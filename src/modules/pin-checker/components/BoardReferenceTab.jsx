import { useState, useMemo } from 'react';
import { Search, AlertTriangle, RotateCcw, Cpu } from 'lucide-react';
import { MCU_BOARD_FAMILIES, MCU_BOARD_PROFILES } from '../mcuBoards';

const FILTERS = [
  { id: 'all', label: 'All Pins' },
  { id: 'safe', label: 'Safe General' },
  { id: 'ft', label: '5V Tolerant / Native' },
  { id: 'adc', label: 'ADC / DAC' },
  { id: 'comms', label: 'I2C / SPI / UART' },
  { id: 'pwm', label: 'PWM / Timer' },
  { id: 'avoid', label: 'Trap / Caution' },
];

const TRAP_FLAGS = new Set([
  'psram_reserved',
  'uart_spi_clash',
  'rstdisbl_risk',
  'has_5v_pullup',
  'mega_not_i2c_hint',
]);

const CAUTION_FLAGS = new Set([
  'tt_3v3_only',
  'strapping',
  'input_only',
  'no_pullup',
  'adc2_wifi',
  'open_drain',
  'jtag_default',
  'low_drive_3ma',
  'analog_switch',
  'usb_bus',
  'usb_uart_bridge',
  'debug_swd',
  'debug_jtag',
  'debug_icsp',
  'eth_phy',
  'mssp_shared',
  'no_backpower',
  'crystal',
  'adc_analog_not_5vt',
  'five_v_tol_only_powered',
]);

const NOTE_FLAGS = new Set([
  'onboard_led',
  'analog_default',
  'adc3_lse_errata',
  'button',
  'dac',
]);

const FLAG_LABELS = {
  tt_3v3_only: '3.3 V max (not 5 V-tol)',
  adc_analog_not_5vt: '3.3 V only in ADC mode',
  five_v_tol_only_powered: '5 V-tol only when powered',
  adc3_lse_errata: '12-bit max w/ LSE running',
  analog_switch: 'Analog switch (±1 mA max)',
  low_drive_3ma: '3 mA sink max',
  strapping: 'Boot strapping pin',
  input_only: 'Input only',
  no_pullup: 'No internal pull-up',
  adc2_wifi: 'ADC2 conflicts w/ Wi-Fi',
  psram_reserved: 'Reserved on Octal PSRAM',
  no_backpower: 'Do not back-power when off',
  open_drain: 'Open-drain (needs pull-up)',
  jtag_default: 'JTAG locked by default',
  analog_default: 'Boots as analog (ADCON1)',
  has_5v_pullup: 'Onboard 10 kΩ → 5 V pull-up',
  mega_not_i2c_hint: 'Not I2C on Mega (use D20/D21)',
  usb_uart_bridge: 'Shared w/ USB-Serial',
  usb_bus: 'Shared w/ USB data bus',
  debug_swd: 'Shared w/ SWD debugger',
  debug_jtag: 'Shared w/ JTAG debugger',
  debug_icsp: 'Shared w/ ICSP programmer',
  eth_phy: 'Onboard Ethernet RMII PHY',
  mssp_shared: 'Shared I2C/SPI engine',
  uart_spi_clash: 'UART RX / SPI SDO clash',
  rstdisbl_risk: 'RSTDISBL locks out ISP',
  onboard_led: 'Onboard LED attached',
  button: 'Onboard pushbutton',
  crystal: '32.768 kHz LSE crystal',
  dac: 'DAC output',
};

function getPinStatus(p) {
  const flags = p.flags || [];
  if (flags.some((f) => TRAP_FLAGS.has(f))) return 'trap';
  if (flags.some((f) => CAUTION_FLAGS.has(f))) return 'caution';
  if (flags.some((f) => NOTE_FLAGS.has(f))) return 'note';
  return 'safe';
}

function getFiveVoltDisplay(board, p) {
  const flags = p.flags || [];
  if (board.fiveVoltMode === 'native5v' && p.fiveVoltTol) {
    return { text: '5 V Native', cls: 'text-emerald-700 dark:text-emerald-400' };
  }
  if (flags.includes('adc_analog_not_5vt')) {
    return { text: 'FT Dig (3.3 V ADC)', cls: 'text-amber-700 dark:text-amber-400' };
  }
  if (flags.includes('five_v_tol_only_powered')) {
    return { text: 'FT (Powered Only)', cls: 'text-amber-700 dark:text-amber-400' };
  }
  if (p.fiveVoltTol) {
    return { text: 'YES (FT)', cls: 'text-emerald-700 dark:text-emerald-400' };
  }
  const rail = board.logicVoltage >= 4.5 ? '3.3 V' : `${board.logicVoltage} V`;
  return { text: `NO (${rail})`, cls: 'text-red-600 dark:text-red-400' };
}

function getGotchas(p) {
  const parts = [];
  if (p.note) parts.push(p.note);
  for (const f of p.flags || []) {
    const label = FLAG_LABELS[f];
    if (label && !parts.some((t) => t.toLowerCase().includes(label.toLowerCase().slice(0, 12)))) {
      parts.push(label);
    }
  }
  return parts.length > 0 ? parts.join(' · ') : '—';
}

function matchesFilter(p, status, filter) {
  const role = (p.role || '').toLowerCase();
  const flags = p.flags || [];

  if (filter === 'safe') return status === 'safe';
  if (filter === 'ft') return Boolean(p.fiveVoltTol);
  if (filter === 'adc') {
    return (
      role.includes('adc') ||
      role.includes('dac') ||
      role.includes('analog') ||
      flags.some((f) =>
        ['adc_cap', 'adc_analog_not_5vt', 'adc2_wifi', 'adc3_lse_errata', 'analog_default', 'analog_switch', 'dac'].includes(f)
      )
    );
  }
  if (filter === 'comms') {
    return (
      role.includes('i2c') ||
      role.includes('spi') ||
      role.includes('uart') ||
      role.includes('usart') ||
      role.includes('lpuart') ||
      role.includes('twi') ||
      role.includes('mssp') ||
      role.includes('usi') ||
      flags.some((f) => ['i2c_sda', 'i2c_scl', 'mssp_shared', 'usb_uart_bridge', 'uart_spi_clash'].includes(f))
    );
  }
  if (filter === 'pwm') {
    return (
      role.includes('pwm') ||
      role.includes('tim') ||
      role.includes('oc0') ||
      role.includes('oc1') ||
      role.includes('oc2') ||
      role.includes('ccp')
    );
  }
  if (filter === 'avoid') return status === 'trap' || status === 'caution';
  return true;
}

const BADGE_CLASSES = {
  trap: 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300',
  caution: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
  note: 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300',
  safe: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
};

export default function BoardReferenceTab() {
  const [selectedFamily, setSelectedFamily] = useState('All');
  const [boardId, setBoardId] = useState('stm32h753zi');
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');

  const familyBoards = useMemo(
    () =>
      selectedFamily === 'All'
        ? MCU_BOARD_PROFILES
        : MCU_BOARD_PROFILES.filter((b) => b.family === selectedFamily),
    [selectedFamily]
  );

  const board =
    MCU_BOARD_PROFILES.find((b) => b.id === boardId) || MCU_BOARD_PROFILES[0];

  const handleFamilyChange = (fam) => {
    setSelectedFamily(fam);
    if (fam !== 'All' && board.family !== fam) {
      const first = MCU_BOARD_PROFILES.find((b) => b.family === fam);
      if (first) setBoardId(first.id);
    }
  };

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (board.pins || [])
      .map((p) => ({
        ...p,
        status: getPinStatus(p),
        gotchaText: getGotchas(p),
      }))
      .filter((p) => {
        if (!matchesFilter(p, p.status, filter)) return false;
        if (!q) return true;
        return (
          p.id.toLowerCase().includes(q) ||
          (p.alt || []).some((a) => a.toLowerCase().includes(q)) ||
          (p.role || '').toLowerCase().includes(q) ||
          p.gotchaText.toLowerCase().includes(q) ||
          (p.flags || []).some((f) => f.toLowerCase().includes(q))
        );
      });
  }, [board, filter, query]);

  const busEntries = board.buses ? Object.entries(board.buses) : [];

  return (
    <div className="space-y-4">
      {/* Selector & Filters Card */}
      <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {MCU_BOARD_FAMILIES.map((fam) => (
            <button
              key={fam}
              type="button"
              onClick={() => handleFamilyChange(fam)}
              className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition ${
                selectedFamily === fam
                  ? 'bg-[#182B49] text-white border-[#182B49] dark:bg-cyan-500 dark:text-slate-950 dark:border-cyan-400'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 dark:bg-slate-950 dark:text-slate-300 dark:border-slate-800'
              }`}
            >
              {fam}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <select
            value={board.id}
            onChange={(e) => setBoardId(e.target.value)}
            className="w-full sm:max-w-md rounded-xl px-3.5 py-2 text-xs font-bold bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-[#182B49] dark:text-white focus:outline-none focus:border-cyan-500"
          >
            {familyBoards.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} ({b.logicVoltage} V)
              </option>
            ))}
          </select>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter pin, PA5, I2C, strapping..."
              className="w-full text-xs rounded-xl pl-8 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-[#182B49] dark:text-white focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                filter === f.id
                  ? 'bg-[#182B49] text-white border-[#182B49] dark:bg-cyan-500/25 dark:text-cyan-200 dark:border-cyan-400/50'
                  : 'bg-white text-slate-600 border-slate-200 dark:bg-slate-950 dark:text-slate-400 dark:border-slate-800'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Bus Summary */}
        {busEntries.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-[11px] pt-2 border-t border-slate-100 dark:border-slate-800">
            {busEntries.map(([bus, vals]) => (
              <div
                key={bus}
                className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800"
              >
                <span className="uppercase font-extrabold text-[#182B49] dark:text-cyan-300 mr-1.5">
                  {bus}:
                </span>
                <span className="font-mono text-slate-600 dark:text-slate-300">
                  {vals.join(' · ')}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Board Specs & Warnings */}
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-600 dark:text-slate-400">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[#182B49] dark:text-slate-200 font-bold">
            <Cpu className="w-3 h-3" />
            {board.family}
          </span>
          <span>Logic: {board.logicVoltage} V</span>
          <span>·</span>
          <span>Pin max: {board.perPinMaRec} mA rec / {board.perPinMaAbs} mA abs</span>
          <span>·</span>
          <span>Total max: {board.totalMaAbs} mA</span>
        </div>

        {board.warnings?.length > 0 && (
          <ul className="rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 p-3 text-[11px] text-amber-950 dark:text-amber-100/90 space-y-1 list-disc list-inside">
            {board.warnings.map((n, i) => (
              <li key={i}>{n}</li>
            ))}
          </ul>
        )}
      </div>

      {/* Pin Table */}
      <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-sm">
        {(board.pins || []).length === 0 ? (
          <div className="p-8 text-center space-y-2 text-xs text-slate-600 dark:text-slate-300">
            <AlertTriangle className="w-5 h-5 text-amber-500 mx-auto" />
            <div className="font-bold text-[#182B49] dark:text-white">
              No individual pin rows stored for {board.name}
            </div>
            <p className="max-w-md mx-auto text-slate-500 dark:text-slate-400">
              This entry is a specs-only reference ({board.family}). Verify exact LQFP pin numbers, alternate functions, and 5 V tolerance in STM32CubeMX and the official datasheet before wiring.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
            <table className="w-full text-xs text-left">
              <thead className="sticky top-0 bg-slate-100 dark:bg-slate-950 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-2.5">Pin / Alias</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5">5V Input</th>
                  <th className="px-3 py-2.5">Functions</th>
                  <th className="px-4 py-2.5">Gotchas & Flags</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {rows.map((p) => {
                  const fiveV = getFiveVoltDisplay(board, p);
                  return (
                    <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/35">
                      <td className="px-4 py-2.5 font-mono whitespace-nowrap">
                        <span className="font-extrabold text-[#182B49] dark:text-white">
                          {p.id}
                        </span>
                        {p.alt?.length > 0 && (
                          <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                            {p.alt.join(', ')}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${BADGE_CLASSES[p.status]}`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className={`px-3 py-2.5 whitespace-nowrap font-mono font-semibold ${fiveV.cls}`}>
                        {fiveV.text}
                      </td>
                      <td className="px-3 py-2.5 text-slate-700 dark:text-slate-300">
                        {p.role}
                      </td>
                      <td className="px-4 py-2.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {p.gotchaText}
                      </td>
                    </tr>
                  );
                })}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-xs text-slate-500 dark:text-slate-400 space-y-2">
                      <div>No pins match the current filter and search query.</div>
                      <button
                        type="button"
                        onClick={() => {
                          setFilter('all');
                          setQuery('');
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Reset filters
                      </button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}