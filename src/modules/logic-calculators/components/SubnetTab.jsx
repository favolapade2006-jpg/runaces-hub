import { useState, useMemo } from 'react';
import { Network, AlertCircle, Split } from 'lucide-react';
import { solveSubnet, splitSubnet, maskToPrefix } from '../utils';

export default function SubnetTab() {
  const [ipInput, setIpInput] = useState('192.168.10.77');
  const [prefix, setPrefix] = useState(26);
  const [maskDraft, setMaskDraft] = useState('');
  const [maskError, setMaskError] = useState('');
  const [splitDelta, setSplitDelta] = useState(2);

  const result = useMemo(
    () => solveSubnet(ipInput, prefix),
    [ipInput, prefix]
  );

  const childPrefix = Math.min(32, prefix + splitDelta);
  const subnets = useMemo(() => {
    if (result.error || childPrefix <= prefix) return [];
    return splitSubnet(result.networkInt, prefix, childPrefix);
  }, [result, prefix, childPrefix]);

  function handleCidrChange(val) {
    setPrefix(val);
    setMaskError('');
    setMaskDraft('');
  }

  function handleMaskApply(val) {
    setMaskDraft(val);
    if (!val.trim()) {
      setMaskError('');
      return;
    }
    const p = maskToPrefix(val);
    if (p === null) {
      setMaskError('Enter a contiguous subnet mask (e.g. 255.255.255.192).');
      return;
    }
    setMaskError('');
    setPrefix(p);
  }

  function handleIpPasteOrChange(raw) {
    if (raw.includes('/')) {
      const [ipPart, cidrPart] = raw.split('/');
      setIpInput(ipPart.trim());
      const p = parseInt(cidrPart, 10);
      if (Number.isInteger(p) && p >= 0 && p <= 32) {
        setPrefix(p);
      }
      return;
    }
    setIpInput(raw);
  }

  return (
    <div className="space-y-4">
      {/* Input Card */}
      <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-600 text-white flex items-center justify-center shadow-xs">
            <Network className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#182B49] dark:text-white">
              IPv4 CIDR & Subnet Calculator
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Type an IP (or full CIDR like <code>10.20.30.40/22</code>) and adjust prefix length or dotted mask.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-5 space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              IPv4 Address
            </label>
            <input
              type="text"
              value={ipInput}
              onChange={(e) => handleIpPasteOrChange(e.target.value)}
              placeholder="192.168.10.77"
              className="w-full font-mono text-sm font-bold rounded-xl px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-[#182B49] dark:text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="md:col-span-3 space-y-1">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <span>CIDR Prefix</span>
              <span className="font-mono text-cyan-700 dark:text-cyan-400">/{prefix}</span>
            </div>
            <input
              type="range"
              min="0"
              max="32"
              value={prefix}
              onChange={(e) => handleCidrChange(Number(e.target.value))}
              aria-label="CIDR prefix length"
              className="w-full accent-cyan-500 h-2 cursor-pointer mt-2"
            />
          </div>

          <div className="md:col-span-4 space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Subnet Mask Override
            </label>
            <input
              type="text"
              value={maskDraft}
              onChange={(e) => handleMaskApply(e.target.value)}
              placeholder={result.error ? '255.255.255.0' : result.mask}
              className="w-full font-mono text-sm font-bold rounded-xl px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-[#182B49] dark:text-white focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        {(result.error || maskError) && (
          <div className="rounded-xl bg-red-50 border border-red-200 dark:bg-red-500/10 dark:border-red-500/35 px-3.5 py-2 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{result.error || maskError}</span>
          </div>
        )}
      </div>

      {!result.error && (
        <>
          {/* Summary Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              { label: 'Network ID', val: result.cidr, sub: `Mask: ${result.mask}`, color: 'from-cyan-500 to-sky-500' },
              { label: 'Usable Range', val: `${result.firstHost} – ${result.lastHost}`, sub: `${result.usableHosts.toLocaleString()} usable host(s)`, color: 'from-emerald-500 to-teal-400' },
              { label: 'Broadcast', val: result.broadcast, sub: `Wildcard: ${result.wildcard}`, color: 'from-violet-500 to-indigo-500' },
              { label: 'Classification', val: result.ipClass, sub: `${result.scope} · ${result.totalAddresses.toLocaleString()} total`, color: 'from-amber-400 to-orange-500' },
            ].map((card) => (
              <div
                key={card.label}
                className="relative overflow-hidden rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 shadow-sm"
              >
                <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${card.color}`} />
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {card.label}
                </div>
                <div className="font-mono text-sm sm:text-base font-extrabold text-[#182B49] dark:text-white mt-1.5 break-all">
                  {card.val}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  {card.sub}
                </div>
              </div>
            ))}
          </div>

          {result.note && (
            <div className="rounded-xl bg-sky-50 border border-sky-200 dark:bg-sky-500/10 dark:border-sky-500/30 px-4 py-2 text-xs text-sky-800 dark:text-sky-300">
              {result.note}
            </div>
          )}

          {/* Binary Octet Breakdown */}
          <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#182B49] dark:text-white">
                Binary Network vs Host Bits
              </span>
              <div className="flex items-center gap-3 text-[11px] font-semibold">
                <span className="inline-flex items-center gap-1.5 text-cyan-700 dark:text-cyan-300">
                  <span className="w-2.5 h-2.5 rounded-xs bg-cyan-500" />
                  Network ({prefix} bits)
                </span>
                <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
                  <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" />
                  Host ({32 - prefix} bits)
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <div className="grid grid-cols-4 gap-2 min-w-[480px] font-mono text-xs">
                {result.netOctets.map((octet, oIdx) => (
                  <div
                    key={oIdx}
                    className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2.5 text-center space-y-1"
                  >
                    <div className="text-[10px] text-slate-400">Octet {oIdx + 1}</div>
                    <div className="flex justify-center gap-0.5 font-extrabold">
                      {octet.split('').map((bit, bIdx) => {
                        const globalBit = oIdx * 8 + bIdx;
                        const isNet = globalBit < prefix;
                        return (
                          <span
                            key={bIdx}
                            className={`px-1 py-0.5 rounded-xs ${
                              isNet
                                ? 'bg-cyan-500/20 text-cyan-800 dark:text-cyan-300'
                                : 'bg-emerald-500/20 text-emerald-800 dark:text-emerald-300'
                            }`}
                          >
                            {bit}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Equal Subnet Splitter */}
          {prefix < 32 && (
            <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-sm">
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-950/40">
                <div className="flex items-center gap-2 text-xs font-bold text-[#182B49] dark:text-white">
                  <Split className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                  <span>
                    Equal Subnet Splitter ({subnets.length} subnets at /{childPrefix})
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {[1, 2, 3, 4].map((d) => {
                    const disabled = prefix + d > 32;
                    return (
                      <button
                        key={d}
                        type="button"
                        disabled={disabled}
                        onClick={() => setSplitDelta(d)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition disabled:opacity-35 ${
                          splitDelta === d && !disabled
                            ? 'bg-violet-50 text-violet-700 border-violet-300 dark:bg-violet-500/20 dark:text-violet-300 dark:border-violet-500/40'
                            : 'bg-white text-slate-600 border-slate-200 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-700'
                        }`}
                      >
                        {1 << d}× (/{Math.min(32, prefix + d)})
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="overflow-x-auto max-h-[340px] overflow-y-auto">
                <table className="w-full text-xs text-left font-mono">
                  <thead className="sticky top-0 bg-slate-100 dark:bg-slate-950 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="px-4 py-2.5">#</th>
                      <th className="px-3 py-2.5">Subnet</th>
                      <th className="px-3 py-2.5">Usable Range</th>
                      <th className="px-3 py-2.5">Broadcast</th>
                      <th className="px-4 py-2.5 text-right">Hosts</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    {subnets.map((s) => (
                      <tr key={s.cidr} className="hover:bg-slate-50 dark:hover:bg-slate-800/35">
                        <td className="px-4 py-2 text-slate-400">{s.index}</td>
                        <td className="px-3 py-2 font-bold text-[#182B49] dark:text-cyan-300">{s.cidr}</td>
                        <td className="px-3 py-2 text-slate-700 dark:text-slate-300">
                          {s.firstHost} – {s.lastHost}
                        </td>
                        <td className="px-3 py-2 text-slate-500 dark:text-slate-400">{s.broadcast}</td>
                        <td className="px-4 py-2 text-right font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                          {s.usableHosts.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}