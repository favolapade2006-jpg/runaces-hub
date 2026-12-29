const E24_SERIES = [
  1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0,
  3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1,
];

function toFiniteNonNeg(val) {
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return null;
  return n;
}

export function nearestE24(targetOhms) {
  const ohm = toFiniteNonNeg(targetOhms);
  if (ohm === null || ohm <= 0) return null;

  const decade = Math.pow(10, Math.floor(Math.log10(ohm)));
  let best = E24_SERIES[0] * decade;
  let bestDiff = Math.abs(best - ohm);

  for (const mult of [0.1, 1, 10]) {
    for (const val of E24_SERIES) {
      const candidate = val * decade * mult;
      const diff = Math.abs(candidate - ohm);
      if (diff < bestDiff) {
        best = candidate;
        bestDiff = diff;
      }
    }
  }
  return Math.round(best * 100) / 100;
}

export function calcDividerOutput(vin, r1Ohms, r2Ohms) {
  const v = toFiniteNonNeg(vin);
  const r1 = toFiniteNonNeg(r1Ohms);
  const r2 = toFiniteNonNeg(r2Ohms);
  if (v === null || r1 === null || r2 === null) return null;

  const sum = r1 + r2;
  if (sum <= 0) return { vout: 0, currentMa: 0 };

  const vout = (v * r2) / sum;
  const currentMa = (v / sum) * 1000;
  return { vout, currentMa };
}

export function calcLedResistor(vSupply, vForward, currentMa) {
  const vs = toFiniteNonNeg(vSupply);
  const vf = toFiniteNonNeg(vForward);
  const ma = toFiniteNonNeg(currentMa);
  if (vs === null || vf === null || ma === null || ma <= 0 || vs <= vf) {
    return null;
  }

  const iAmps = ma / 1000;
  const idealOhms = (vs - vf) / iAmps;
  const e24Ohms = nearestE24(idealOhms);
  const actualCurrentMa = e24Ohms ? ((vs - vf) / e24Ohms) * 1000 : ma;
  const powerMw = e24Ohms ? Math.pow(actualCurrentMa / 1000, 2) * e24Ohms * 1000 : 0;

  return {
    idealOhms,
    e24Ohms,
    actualCurrentMa,
    powerMw,
  };
}

export function calcNe555Astable(r1KOhms, r2KOhms, cUf) {
  const r1 = toFiniteNonNeg(r1KOhms);
  const r2 = toFiniteNonNeg(r2KOhms);
  const c = toFiniteNonNeg(cUf);
  if (r1 === null || r2 === null || c === null || c <= 0) return null;

  const r1Ohm = r1 * 1000;
  const r2Ohm = r2 * 1000;
  const cFarad = c * 1e-6;

  const denom = (r1Ohm + 2 * r2Ohm) * cFarad;
  if (denom <= 0) return null;

  const freqHz = 1.44 / denom;
  const tHighMs = 0.693 * (r1Ohm + r2Ohm) * cFarad * 1000;
  const tLowMs = 0.693 * r2Ohm * cFarad * 1000;
  const periodMs = tHighMs + tLowMs;
  const dutyCyclePct = periodMs > 0 ? (tHighMs / periodMs) * 100 : 0;

  return { freqHz, tHighMs, tLowMs, periodMs, dutyCyclePct };
}