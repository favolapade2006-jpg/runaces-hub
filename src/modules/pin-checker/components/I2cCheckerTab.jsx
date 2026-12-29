import { useState, useMemo } from 'react';
import { Plus, Trash2, Sparkles, AlertTriangle, CheckCircle2, Search } from 'lucide-react';
import { I2C_DEVICES, formatHexAddr } from '../data';
import { analyzeI2cBus, autoResolveI2cAddresses } from '../checker';

const DEVICE_MAP = Object.fromEntries(I2C_DEVICES.map((d) => [d.id, d]));

function makeUid() {
  return `i2c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export default function I2cCheckerTab() {
  const [hostVoltage, setHostVoltage] = useState(3.3);
  const [search, setSearch] = useState('');
  const [solveMessage, setSolveMessage] = useState('');
  const [busDevices, setBusDevices] = useState([
    { uid: 'd1', deviceId: 'ssd1306', address: 0x3C, customName: 'OLED Display' },
    { uid: 'd2', deviceId: 'mpu6050', address: 0x68, customName: 'MPU6050 IMU' },
    { uid: 'd3', deviceId: 'ds3231', address: 0x68, customName: 'DS3231 RTC' },
  ]);

  const analysis = useMemo(
    () => analyzeI2cBus(busDevices, hostVoltage),
    [busDevices, hostVoltage]
  );

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return I2C_DEVICES;
    return I2C_DEVICES.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.addresses.some((a) => formatHexAddr(a).toLowerCase().includes(q))
    );
  }, [search]);

  function addDevice(deviceId) {
    const spec = DEVICE_MAP[deviceId];
    if (!spec) return;
    setSolveMessage('');
    setBusDevices((prev) => [
      ...prev,
      {
        uid: makeUid(),
        deviceId,
        address: spec.defaultAddr,
        customName: spec.name.split(' (')[0],
      },
    ]);
  }

  function updateAddress(uid, addr) {
    setSolveMessage('');
    setBusDevices((prev) =>
      prev.map((d) => (d.uid === uid ? { ...d, address: Number(addr) } : d))
    );
  }

  function removeDevice(uid) {
    setSolveMessage('');
    setBusDevices((prev) => prev.filter((d) => d.uid !== uid));
  }

  function handleAutoSolve() {
    const res = autoResolveI2cAddresses(busDevices);
    if (res.solved) {
      setBusDevices(res.devices);
      setSolveMessage('Auto-assigned unique jumper addresses for every device on the bus.');
    } else {
      setSolveMessage(
        'Cannot resolve all collisions with hardware jumpers alone — add an I2C multiplexer (e.g. TCA9548A) or put one conflicting device on a second I2C bus.'
      );
    }
  }

  // Standard usable 7-bit address space: 0x08 to 0x77
  const gridAddresses = useMemo(() => {
    const arr = [];
    for (let a = 0x08; a <= 0x77; a += 1) arr.push(a);
    return arr;
  }, []);

  return (
    <div className="space-y-4">
      {/* Top Controls */}
      <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-[#182B49] dark:text-white mr-1">
            MCU Logic Rail:
          </span>
          {[3.3, 5].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setHostVoltage(v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                hostVoltage === v
                  ? 'bg-cyan-50 text-cyan-800 border-cyan-300 dark:bg-cyan-500/20 dark:text-cyan-300 dark:border-cyan-500/40'
                  : 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-950 dark:text-slate-400 dark:border-slate-800'
              }`}
            >
              {v} V Bus
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleAutoSolve}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:opacity-95 shadow-xs"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Auto-Solve Addresses
        </button>
      </div>

      {solveMessage && (
        <div
          className={`rounded-xl px-4 py-2.5 text-xs font-semibold border ${
            analysis.collisions.length === 0
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-500/12 dark:border-emerald-500/35 dark:text-emerald-300'
              : 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-500/12 dark:border-amber-500/35 dark:text-amber-300'
          }`}
        >
          {solveMessage}
        </div>
      )}

      {/* Collision Status Banner */}
      {analysis.collisions.length > 0 ? (
        <div className="rounded-2xl bg-red-50 border border-red-200 dark:bg-red-500/12 dark:border-red-500/35 p-4 space-y-2 text-red-800 dark:text-red-200">
          <div className="flex items-center gap-2 font-extrabold text-sm">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              {analysis.collisions.length} I2C Address Collision{analysis.collisions.length > 1 ? 's' : ''} Detected
            </span>
          </div>
          <div className="space-y-1 text-xs">
            {analysis.collisions.map((c) => (
              <div key={c.hex} className="font-mono">
                <strong>{c.hex}</strong> (8-bit W: {formatHexAddr((c.address << 1) & 0xFF)}) →{' '}
                {c.devices.map((d) => d.customName).join(' & ')}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 dark:bg-emerald-500/12 dark:border-emerald-500/35 p-3.5 flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-300">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>No address collisions across {busDevices.length} device(s) on this I2C bus.</span>
        </div>
      )}

      {analysis.pullupWarnings.map((w, idx) => (
        <div
          key={idx}
          className="rounded-xl bg-amber-50 border border-amber-200 dark:bg-amber-500/12 dark:border-amber-500/35 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2"
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{w}</span>
        </div>
      ))}

      {/* Main Split: Active Bus + Device Picker */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Devices on Bus */}
        <div className="xl:col-span-7 rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-xs font-bold text-[#182B49] dark:text-white">
            Active Bus Devices ({busDevices.length})
          </div>

          {busDevices.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              Add devices from the catalog on the right to check for address overlaps.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {busDevices.map((inst) => {
                const spec = DEVICE_MAP[inst.deviceId];
                const isConflict = (analysis.addrBuckets[inst.address]?.length || 0) > 1;
                return (
                  <div
                    key={inst.uid}
                    className={`p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                      isConflict ? 'bg-red-50/60 dark:bg-red-500/8' : ''
                    }`}
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-xs font-bold text-[#182B49] dark:text-white flex items-center gap-2">
                        <span>{inst.customName}</span>
                        {isConflict && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-100 text-red-700 dark:bg-red-500/25 dark:text-red-300">
                            COLLISION
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {spec?.selector}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-right">
                        <select
                          value={inst.address}
                          onChange={(e) => updateAddress(inst.uid, e.target.value)}
                          className="font-mono text-xs font-bold rounded-lg px-2.5 py-1.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-[#182B49] dark:text-cyan-300"
                        >
                          {spec?.addresses.map((addr) => (
                            <option key={addr} value={addr}>
                              {formatHexAddr(addr)} (8b: {formatHexAddr(addr << 1)})
                            </option>
                          ))}
                        </select>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeDevice(inst.uid)}
                        aria-label={`Remove ${inst.customName}`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/15"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Device Catalog */}
        <div className="xl:col-span-5 rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 shadow-sm space-y-3">
          <div className="text-xs font-bold text-[#182B49] dark:text-white">
            Add Sensor / Display
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search MPU6050, 0x3C, OLED..."
              className="w-full text-xs rounded-xl pl-8 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-[#182B49] dark:text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="space-y-1.5 max-h-[340px] overflow-y-auto pr-1">
            {filteredCatalog.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => addDevice(d.id)}
                className="w-full text-left rounded-xl border border-slate-200 dark:border-slate-800 hover:border-cyan-400 dark:hover:border-cyan-500/50 bg-slate-50/70 dark:bg-slate-950/60 px-3 py-2 flex items-center justify-between gap-2 transition"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#182B49] dark:text-slate-100 truncate">
                    {d.name}
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                    {d.addresses.map(formatHexAddr).join(', ')}
                  </div>
                </div>
                <Plus className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 7-bit Address Map (0x08 - 0x77) */}
      <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-[#182B49] dark:text-white">
            7-bit I2C Address Map (0x08–0x77)
          </span>
          <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" />
              Used (OK)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-red-500" />
              Collision
            </span>
          </div>
        </div>

        <div className="grid grid-cols-8 sm:grid-cols-14 gap-1 font-mono text-[10px]">
          {gridAddresses.map((addr) => {
            const occupants = analysis.addrBuckets[addr] || [];
            const title =
              occupants.length > 0
                ? `${formatHexAddr(addr)}: ${occupants.map((o) => o.customName).join(', ')}`
                : `${formatHexAddr(addr)} (free)`;
            return (
              <div
                key={addr}
                title={title}
                className={`h-7 rounded-md flex items-center justify-center font-bold border transition ${
                  occupants.length > 1
                    ? 'bg-red-500 text-white border-red-600 shadow-xs'
                    : occupants.length === 1
                    ? 'bg-emerald-500 text-white border-emerald-600'
                    : 'bg-slate-50 text-slate-400 border-slate-200/80 dark:bg-slate-950 dark:text-slate-600 dark:border-slate-800'
                }`}
              >
                {addr.toString(16).toUpperCase().padStart(2, '0')}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}