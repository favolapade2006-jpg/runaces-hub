/* -------------------------------------------------------------------------- */
/*  Boolean Expression Parser & Truth Table Generator                         */
/* -------------------------------------------------------------------------- */

const BOOL_KEYWORDS = new Set(['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR', 'XNOR']);

function tokenizeBoolean(input) {
  const raw = [];
  let i = 0;

  while (i < input.length) {
    const ch = input[i];

    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }

    if (ch === '(') {
      raw.push({ type: 'LPAREN', value: '(' });
      i += 1;
      continue;
    }
    if (ch === ')') {
      raw.push({ type: 'RPAREN', value: ')' });
      i += 1;
      continue;
    }
    if (ch === "'" || ch === '’') {
      raw.push({ type: 'POST_NOT', value: "'" });
      i += 1;
      continue;
    }
    if (ch === '!' || ch === '~' || ch === '¬') {
      raw.push({ type: 'NOT', value: 'NOT' });
      i += 1;
      continue;
    }
    if (ch === '&') {
      raw.push({ type: 'AND', value: 'AND' });
      i += input[i + 1] === '&' ? 2 : 1;
      continue;
    }
    if (ch === '*' || ch === '.' || ch === '·' || ch === '∧') {
      raw.push({ type: 'AND', value: 'AND' });
      i += 1;
      continue;
    }
    if (ch === '|') {
      raw.push({ type: 'OR', value: 'OR' });
      i += input[i + 1] === '|' ? 2 : 1;
      continue;
    }
    if (ch === '+' || ch === '∨') {
      raw.push({ type: 'OR', value: 'OR' });
      i += 1;
      continue;
    }
    if (ch === '^' || ch === '⊕') {
      raw.push({ type: 'XOR', value: 'XOR' });
      i += 1;
      continue;
    }
    if (ch === '⊙') {
      raw.push({ type: 'XNOR', value: 'XNOR' });
      i += 1;
      continue;
    }
    if (ch === '0' || ch === '1') {
      raw.push({ type: 'CONST', value: Number(ch) });
      i += 1;
      continue;
    }
    if (/[A-Za-z]/.test(ch)) {
      let word = '';
      while (i < input.length && /[A-Za-z]/.test(input[i])) {
        word += input[i];
        i += 1;
      }
      const upper = word.toUpperCase();
      if (BOOL_KEYWORDS.has(upper)) {
        raw.push({ type: upper, value: upper });
      } else {
        for (const letter of upper) {
          raw.push({ type: 'VAR', value: letter });
        }
      }
      continue;
    }

    return { error: `Unexpected character "${ch}". Use letters, 0/1, (, ), ', !, &, +, ^, |, or AND/OR/NOT/XOR/NAND/NOR/XNOR.` };
  }

  // Insert implicit AND tokens (e.g., AB, A'B, A(B+C), (A+B)(C+D))
  const tokens = [];
  const endsOperand = (t) =>
    t && (t.type === 'VAR' || t.type === 'CONST' || t.type === 'RPAREN' || t.type === 'POST_NOT');
  const startsOperand = (t) =>
    t && (t.type === 'VAR' || t.type === 'CONST' || t.type === 'LPAREN' || t.type === 'NOT');

  for (let idx = 0; idx < raw.length; idx += 1) {
    const prev = tokens[tokens.length - 1];
    const curr = raw[idx];
    if (endsOperand(prev) && startsOperand(curr)) {
      tokens.push({ type: 'AND', value: 'AND' });
    }
    tokens.push(curr);
  }

  return { tokens };
}

export function parseBooleanExpr(input) {
  const trimmed = String(input || '').trim();
  if (!trimmed) {
    return { error: 'Enter a Boolean expression (for example: A\'B + BC + AC\').' };
  }

  const { tokens, error } = tokenizeBoolean(trimmed);
  if (error) return { error };
  if (tokens.length === 0) return { error: 'No tokens found in expression.' };

  let pos = 0;
  const varSet = new Set();

  const peek = () => tokens[pos];
  const consume = () => {
    const t = tokens[pos];
    pos += 1;
    return t;
  };

  function parseOr() {
    let left = parseXor();
    while (peek() && (peek().type === 'OR' || peek().type === 'NOR')) {
      const op = consume().type;
      const right = parseXor();
      left = { type: 'BINARY', op, left, right };
    }
    return left;
  }

  function parseXor() {
    let left = parseAnd();
    while (peek() && (peek().type === 'XOR' || peek().type === 'XNOR')) {
      const op = consume().type;
      const right = parseAnd();
      left = { type: 'BINARY', op, left, right };
    }
    return left;
  }

  function parseAnd() {
    let left = parseNot();
    while (peek() && (peek().type === 'AND' || peek().type === 'NAND')) {
      const op = consume().type;
      const right = parseNot();
      left = { type: 'BINARY', op, left, right };
    }
    return left;
  }

  function parseNot() {
    if (peek() && peek().type === 'NOT') {
      consume();
      return { type: 'NOT', operand: parseNot() };
    }
    return parsePostfix();
  }

  function parsePostfix() {
    let node = parsePrimary();
    while (peek() && peek().type === 'POST_NOT') {
      consume();
      node = { type: 'NOT', operand: node };
    }
    return node;
  }

  function parsePrimary() {
    const t = peek();
    if (!t) {
      throw new Error('Unexpected end of expression. Check for a missing variable or closing parenthesis.');
    }
    if (t.type === 'CONST') {
      consume();
      return { type: 'CONST', value: t.value };
    }
    if (t.type === 'VAR') {
      consume();
      varSet.add(t.value);
      return { type: 'VAR', name: t.value };
    }
    if (t.type === 'LPAREN') {
      consume();
      const inner = parseOr();
      if (!peek() || peek().type !== 'RPAREN') {
        throw new Error('Missing closing parenthesis ")".');
      }
      consume();
      return inner;
    }
    throw new Error(`Unexpected token "${t.value}". Check your operator placement.`);
  }

  try {
    const ast = parseOr();
    if (pos < tokens.length) {
      throw new Error(`Unexpected token "${tokens[pos].value}" near the end of your expression.`);
    }
    const vars = Array.from(varSet).sort();
    if (vars.length > 5) {
      return { error: 'Truth table supports up to 5 variables (32 rows) to stay readable.' };
    }
    return { ast, vars };
  } catch (err) {
    return { error: err.message || 'Invalid Boolean expression.' };
  }
}

function evalAst(node, env) {
  switch (node.type) {
    case 'CONST':
      return node.value;
    case 'VAR':
      return env[node.name] ? 1 : 0;
    case 'NOT':
      return evalAst(node.operand, env) ? 0 : 1;
    case 'BINARY': {
      const a = evalAst(node.left, env);
      const b = evalAst(node.right, env);
      if (node.op === 'AND') return a & b;
      if (node.op === 'NAND') return a & b ? 0 : 1;
      if (node.op === 'OR') return a | b;
      if (node.op === 'NOR') return a | b ? 0 : 1;
      if (node.op === 'XOR') return a ^ b;
      if (node.op === 'XNOR') return a ^ b ? 0 : 1;
      return 0;
    }
    default:
      return 0;
  }
}

export function generateTruthTable(input) {
  const parsed = parseBooleanExpr(input);
  if (parsed.error) return { error: parsed.error };

  const { ast, vars } = parsed;
  const totalRows = 1 << vars.length;
  const rows = [];
  const minterms = [];
  const maxterms = [];

  for (let m = 0; m < totalRows; m += 1) {
    const env = {};
    const bits = [];
    for (let i = 0; i < vars.length; i += 1) {
      const bit = (m >> (vars.length - 1 - i)) & 1;
      env[vars[i]] = bit;
      bits.push(bit);
    }
    const output = evalAst(ast, env);
    rows.push({ index: m, bits, output });
    if (output === 1) minterms.push(m);
    else maxterms.push(m);
  }

  let simplifiedSop = minterms.length === 0 ? '0' : '1';
  let simplifiedPos = maxterms.length === 0 ? '1' : '0';
  if (vars.length >= 1 && vars.length <= 5) {
    const sopRes = solveQuineMcCluskey(vars, minterms, [], 'sop');
    const posRes = solveQuineMcCluskey(vars, maxterms, [], 'pos');
    simplifiedSop = sopRes.expression;
    simplifiedPos = posRes.expression;
  }

  return {
    vars,
    rows,
    minterms,
    maxterms,
    simplifiedSop,
    simplifiedPos,
  };
}

/* -------------------------------------------------------------------------- */
/*  Quine-McCluskey + Petrick's Method Logic Simplifier & K-Map Layout        */
/* -------------------------------------------------------------------------- */

function popcount(n) {
  let x = n >>> 0;
  let c = 0;
  while (x) {
    x &= x - 1;
    c += 1;
  }
  return c;
}

function formatImplicant(pi, vars, form) {
  const numVars = vars.length;
  const literals = [];
  for (let i = 0; i < numVars; i += 1) {
    const bitPos = numVars - 1 - i;
    if ((pi.mask >> bitPos) & 1) continue;
    const bitVal = (pi.value >> bitPos) & 1;
    if (form === 'sop') {
      literals.push(bitVal === 1 ? vars[i] : `${vars[i]}'`);
    } else {
      // De Morgan inversion for POS maxterm clause
      literals.push(bitVal === 0 ? vars[i] : `${vars[i]}'`);
    }
  }
  if (literals.length === 0) return form === 'sop' ? '1' : '0';
  if (form === 'sop') return literals.join('');
  return literals.length === 1 ? literals[0] : `(${literals.join(' + ')})`;
}

function literalCount(pi, numVars) {
  return numVars - popcount(pi.mask);
}

function solvePetrick(remainingMinterms, pis, numVars) {
  let clauses = remainingMinterms.map((m) =>
    pis
      .map((pi, idx) => (pi.coveredSet.has(m) ? idx : -1))
      .filter((idx) => idx >= 0)
  );

  // Sort shortest clauses first to reduce intermediate expansion
  clauses.sort((a, b) => a.length - b.length);

  let products = [[]];

  for (const clause of clauses) {
    const nextMap = new Map();
    for (const prod of products) {
      // Short-circuit if product already satisfies this clause
      if (clause.some((idx) => prod.includes(idx))) {
        const key = prod.join(',');
        if (!nextMap.has(key)) nextMap.set(key, prod);
        continue;
      }
      for (const idx of clause) {
        const merged = [...prod, idx].sort((a, b) => a - b);
        const key = merged.join(',');
        if (!nextMap.has(key)) nextMap.set(key, merged);
      }
    }

    let candidates = Array.from(nextMap.values()).sort(
      (a, b) =>
        a.length - b.length ||
        a.reduce((s, idx) => s + literalCount(pis[idx], numVars), 0) -
          b.reduce((s, idx) => s + literalCount(pis[idx], numVars), 0)
    );

    // Absorb strict supersets
    const pruned = [];
    for (const cand of candidates) {
      const dominated = pruned.some((p) => p.every((x) => cand.includes(x)));
      if (!dominated) pruned.push(cand);
      if (pruned.length >= 64) break;
    }
    products = pruned;
  }

  return products[0] || [];
}

export function solveQuineMcCluskey(vars, requiredTerms, dontCares = [], form = 'sop') {
  const numVars = vars.length;
  const totalCells = 1 << numVars;

  const reqSet = new Set(requiredTerms);
  const dcSet = new Set(dontCares);

  if (reqSet.size === 0) {
    return {
      expression: form === 'sop' ? '0' : '1',
      groups: [],
    };
  }

  if (reqSet.size + dcSet.size >= totalCells) {
    const allCells = Array.from({ length: totalCells }, (_, i) => i);
    return {
      expression: form === 'sop' ? '1' : '0',
      groups: [
        {
          id: 'const-all',
          term: form === 'sop' ? '1' : '0',
          cells: allCells,
          essential: true,
          value: 0,
          mask: totalCells - 1,
        },
      ],
    };
  }

  // Round 0 implicants include required terms + don't-cares
  let currentMap = new Map();
  for (const t of [...reqSet, ...dcSet]) {
    currentMap.set(`${t}:0`, { value: t, mask: 0, used: false });
  }

  const primeImplicants = [];

  while (currentMap.size > 0) {
    const items = Array.from(currentMap.values());
    const nextMap = new Map();

    // Group by number of 1-bits in value for faster combining
    for (let i = 0; i < items.length; i += 1) {
      const a = items[i];
      for (let j = i + 1; j < items.length; j += 1) {
        const b = items[j];
        if (a.mask !== b.mask) continue;
        const diff = a.value ^ b.value;
        if (diff !== 0 && (diff & (diff - 1)) === 0) {
          a.used = true;
          b.used = true;
          const newMask = a.mask | diff;
          const newValue = a.value & b.value;
          const key = `${newValue}:${newMask}`;
          if (!nextMap.has(key)) {
            nextMap.set(key, { value: newValue, mask: newMask, used: false });
          }
        }
      }
    }

    for (const item of items) {
      if (!item.used) primeImplicants.push(item);
    }

    currentMap = nextMap;
  }

  // Keep only PIs covering at least one required term
  const usefulPis = primeImplicants
    .map((pi) => {
      const coveredSet = new Set();
      for (const m of reqSet) {
        if ((m & ~pi.mask) === pi.value) coveredSet.add(m);
      }
      const allCells = [];
      for (let c = 0; c < totalCells; c += 1) {
        if ((c & ~pi.mask) === pi.value) allCells.push(c);
      }
      return { ...pi, coveredSet, allCells };
    })
    .filter((pi) => pi.coveredSet.size > 0);

  const uncovered = new Set(reqSet);
  const chosen = [];
  const chosenIdx = new Set();

  // Extract Essential Prime Implicants iteratively
  let changed = true;
  while (changed && uncovered.size > 0) {
    changed = false;
    for (const m of Array.from(uncovered)) {
      const covering = [];
      for (let i = 0; i < usefulPis.length; i += 1) {
        if (!chosenIdx.has(i) && usefulPis[i].coveredSet.has(m)) {
          covering.push(i);
        }
      }
      if (covering.length === 1) {
        const pick = covering[0];
        chosenIdx.add(pick);
        chosen.push({ ...usefulPis[pick], essential: true });
        for (const coveredM of usefulPis[pick].coveredSet) {
          uncovered.delete(coveredM);
        }
        changed = true;
      }
    }
  }

  // Solve remaining cyclic chart with Petrick's Method
  if (uncovered.size > 0) {
    const remainingPis = usefulPis.filter((_, idx) => !chosenIdx.has(idx));
    const extraPicks = solvePetrick(Array.from(uncovered), remainingPis, numVars);
    for (const relIdx of extraPicks) {
      chosen.push({ ...remainingPis[relIdx], essential: false });
    }
  }

  // Sort largest groups first, then lexicographically
  chosen.sort(
    (a, b) =>
      b.allCells.length - a.allCells.length || a.value - b.value
  );

  const groups = chosen.map((pi, idx) => ({
    id: `${form}-${idx}-${pi.value}-${pi.mask}`,
    term: formatImplicant(pi, vars, form),
    cells: pi.allCells,
    essential: pi.essential,
    value: pi.value,
    mask: pi.mask,
  }));

  const expression =
    form === 'sop'
      ? groups.map((g) => g.term).join(' + ')
      : groups.map((g) => g.term).join('');

  return { expression, groups };
}

export const KMAP_GROUP_COLORS = [
  {
    name: 'emerald',
    ring: 'ring-emerald-500 dark:ring-emerald-400',
    fill: 'bg-emerald-500/15 dark:bg-emerald-400/20',
    dot: 'bg-emerald-500 dark:bg-emerald-400',
    pill: 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/40',
  },
  {
    name: 'cyan',
    ring: 'ring-cyan-500 dark:ring-cyan-400',
    fill: 'bg-cyan-500/15 dark:bg-cyan-400/20',
    dot: 'bg-cyan-500 dark:bg-cyan-400',
    pill: 'bg-cyan-50 text-cyan-800 border-cyan-300 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/40',
  },
  {
    name: 'violet',
    ring: 'ring-violet-500 dark:ring-violet-400',
    fill: 'bg-violet-500/15 dark:bg-violet-400/20',
    dot: 'bg-violet-500 dark:bg-violet-400',
    pill: 'bg-violet-50 text-violet-800 border-violet-300 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/40',
  },
  {
    name: 'amber',
    ring: 'ring-amber-500 dark:ring-amber-400',
    fill: 'bg-amber-500/15 dark:bg-amber-400/20',
    dot: 'bg-amber-500 dark:bg-amber-400',
    pill: 'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/40',
  },
  {
    name: 'rose',
    ring: 'ring-rose-500 dark:ring-rose-400',
    fill: 'bg-rose-500/15 dark:bg-rose-400/20',
    dot: 'bg-rose-500 dark:bg-rose-400',
    pill: 'bg-rose-50 text-rose-800 border-rose-300 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/40',
  },
  {
    name: 'indigo',
    ring: 'ring-indigo-500 dark:ring-indigo-400',
    fill: 'bg-indigo-500/15 dark:bg-indigo-400/20',
    dot: 'bg-indigo-500 dark:bg-indigo-400',
    pill: 'bg-indigo-50 text-indigo-800 border-indigo-300 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/40',
  },
];

export function getKMapLayout(numVars) {
  if (numVars === 2) {
    return {
      vars: ['A', 'B'],
      rowLabel: 'A',
      colLabel: 'B',
      rowCodes: [0, 1],
      colCodes: [0, 1],
      rowLabels: ['0', '1'],
      colLabels: ['0', '1'],
      colShift: 1,
    };
  }
  if (numVars === 3) {
    return {
      vars: ['A', 'B', 'C'],
      rowLabel: 'A',
      colLabel: 'BC',
      rowCodes: [0, 1],
      colCodes: [0, 1, 3, 2],
      rowLabels: ['0', '1'],
      colLabels: ['00', '01', '11', '10'],
      colShift: 2,
    };
  }
  return {
    vars: ['A', 'B', 'C', 'D'],
    rowLabel: 'AB',
    colLabel: 'CD',
    rowCodes: [0, 1, 3, 2],
    colCodes: [0, 1, 3, 2],
    rowLabels: ['00', '01', '11', '10'],
    colLabels: ['00', '01', '11', '10'],
    colShift: 2,
  };
}

/* -------------------------------------------------------------------------- */
/*  Base Converter (BigInt Integer + Fractional) & IEEE-754 32-bit            */
/* -------------------------------------------------------------------------- */

const DIGITS = '0123456789ABCDEF';

function parseIntPartBigInt(str, base) {
  const b = BigInt(base);
  let acc = 0n;
  for (const ch of str) {
    acc = acc * b + BigInt(DIGITS.indexOf(ch));
  }
  return acc;
}

function formatFraction(fracVal, base, maxDigits = 10) {
  if (fracVal <= 0) return '';
  let val = fracVal;
  let out = '';
  for (let i = 0; i < maxDigits; i += 1) {
    val *= base;
    const digit = Math.floor(val + 1e-12);
    if (digit >= base) break;
    out += DIGITS[digit];
    val -= digit;
    if (Math.abs(val) < 1e-10) break;
  }
  return out.replace(/0+$/, '');
}

function toTwosComplement(signedBig, bits) {
  const min = -(1n << BigInt(bits - 1));
  const max = (1n << BigInt(bits - 1)) - 1n;
  const uMax = (1n << BigInt(bits)) - 1n;
  if (signedBig >= min && signedBig <= max) {
    const encoded = signedBig < 0n ? (1n << BigInt(bits)) + signedBig : signedBig;
    return {
      fits: true,
      bin: encoded.toString(2).padStart(bits, '0').replace(/(.{4})/g, '$1 ').trim(),
      hex: `0x${encoded.toString(16).toUpperCase().padStart(bits / 4, '0')}`,
    };
  }
  if (signedBig >= 0n && signedBig <= uMax) {
    return {
      fits: true,
      unsignedOnly: true,
      bin: signedBig.toString(2).padStart(bits, '0').replace(/(.{4})/g, '$1 ').trim(),
      hex: `0x${signedBig.toString(16).toUpperCase().padStart(bits / 4, '0')}`,
    };
  }
  return { fits: false };
}

export function convertBase(rawInput, fromBase) {
  let clean = String(rawInput || '')
    .trim()
    .replace(/[\s_]/g, '')
    .toUpperCase();

  if (!clean) return { empty: true };

  let negative = false;
  if (clean.startsWith('-')) {
    negative = true;
    clean = clean.slice(1);
  } else if (clean.startsWith('+')) {
    clean = clean.slice(1);
  }

  // Strip optional radix prefix when matching selected base
  if (fromBase === 16 && clean.startsWith('0X')) clean = clean.slice(2);
  if (fromBase === 2 && clean.startsWith('0B')) clean = clean.slice(2);
  if (fromBase === 8 && clean.startsWith('0O')) clean = clean.slice(2);

  if (!clean || clean === '.') return { error: 'Enter at least one digit.' };

  const parts = clean.split('.');
  if (parts.length > 2) return { error: 'Only one radix point "." is allowed.' };

  const intPart = parts[0] || '0';
  const fracPart = parts[1] || '';
  const validChars = DIGITS.slice(0, fromBase);
  const regex = new RegExp(`^[${validChars}]+$`);

  if (!regex.test(intPart) || (fracPart && !regex.test(fracPart))) {
    return {
      error: `Invalid digit for base ${fromBase}. Allowed: ${validChars.split('').join(', ')}.`,
    };
  }

  const intBig = parseIntPartBigInt(intPart, fromBase);
  const isZero = intBig === 0n && (!fracPart || /^0+$/.test(fracPart));
  const signPrefix = negative && !isZero ? '-' : '';

  let fracVal = 0;
  if (fracPart) {
    for (let i = 0; i < fracPart.length; i += 1) {
      fracVal += DIGITS.indexOf(fracPart[i]) / fromBase ** (i + 1);
    }
  }

  const formatTarget = (base, groupBin = false) => {
    let intStr = intBig.toString(base).toUpperCase();
    if (groupBin) {
      const paddedLen = Math.ceil(intStr.length / 4) * 4;
      intStr = intStr.padStart(paddedLen, '0').replace(/(.{4})/g, '$1 ').trim();
    }
    if (!fracPart || fracVal === 0) return `${signPrefix}${intStr}`;
    const fracStr =
      base === 10
        ? String(Number(fracVal.toFixed(10))).replace(/^0\./, '')
        : formatFraction(fracVal, base, base === 2 ? 12 : 8);
    return fracStr ? `${signPrefix}${intStr}.${fracStr}` : `${signPrefix}${intStr}`;
  };

  const hasFraction = fracPart.length > 0 && fracVal > 0;
  const signedBig = negative ? -intBig : intBig;

  return {
    bin: formatTarget(2, !hasFraction),
    oct: formatTarget(8),
    dec: formatTarget(10),
    hex: formatTarget(16),
    twos8: !hasFraction ? toTwosComplement(signedBig, 8) : null,
    twos16: !hasFraction ? toTwosComplement(signedBig, 16) : null,
  };
}

export function decodeIeee754Bits(uint32Val) {
  const u32 = uint32Val >>> 0;
  const view = new DataView(new ArrayBuffer(4));
  view.setUint32(0, u32, false);

  const floatVal = view.getFloat32(0, false);
  const bin32 = u32.toString(2).padStart(32, '0');
  const signBit = Number(bin32[0]);
  const expBits = bin32.slice(1, 9);
  const mantBits = bin32.slice(9);
  const expRaw = Number.parseInt(expBits, 2);
  const mantRaw = Number.parseInt(mantBits, 2);
  const trimmedMant = mantBits.replace(/0+$/, '') || '0';

  let classification;
  let unbiasedExp;
  let decimalDisplay;
  let formula;

  if (expRaw === 0 && mantRaw === 0) {
    classification = signBit ? 'Negative Zero (-0)' : 'Positive Zero (+0)';
    unbiasedExp = -127;
    decimalDisplay = signBit ? '-0' : '0';
    formula = `(-1)^${signBit} × 0`;
  } else if (expRaw === 0) {
    classification = 'Subnormal (Denormal)';
    unbiasedExp = -126;
    decimalDisplay = String(floatVal);
    formula = `(-1)^${signBit} × (0.${trimmedMant})₂ × 2^(-126)`;
  } else if (expRaw === 255 && mantRaw === 0) {
    classification = signBit ? 'Negative Infinity' : 'Positive Infinity';
    unbiasedExp = 128;
    decimalDisplay = signBit ? '-Infinity' : '+Infinity';
    formula = 'Exponent all 1s, mantissa all 0s';
  } else if (expRaw === 255) {
    classification = 'NaN (Not a Number)';
    unbiasedExp = 128;
    decimalDisplay = 'NaN';
    formula = 'Exponent all 1s, non-zero mantissa';
  } else {
    const absFloat = Math.abs(floatVal);
    classification = 'Normalized';
    unbiasedExp = expRaw - 127;
    decimalDisplay = Object.is(floatVal, -0)
      ? '-0'
      : absFloat >= 1e7 || (absFloat > 0 && absFloat < 1e-4)
        ? floatVal.toExponential(6)
        : String(Number(floatVal.toPrecision(7)));
    formula = `(-1)^${signBit} × (1.${trimmedMant})₂ × 2^(${expRaw} − 127 = ${unbiasedExp})`;
  }

  return {
    u32,
    bin32,
    hex: `0x${u32.toString(16).toUpperCase().padStart(8, '0')}`,
    signBit,
    expBits,
    mantBits,
    expRaw,
    unbiasedExp,
    mantRaw,
    classification,
    decimalDisplay,
    formula,
  };
}

export function encodeDecimalToIeee754(rawDecimal) {
  const s = String(rawDecimal || '').trim().toLowerCase();
  if (!s) return { error: 'Enter a decimal value (e.g. -12.625).' };

  let num;
  if (s === 'inf' || s === '+inf' || s === 'infinity' || s === '+infinity') num = Infinity;
  else if (s === '-inf' || s === '-infinity') num = -Infinity;
  else if (s === 'nan') num = NaN;
  else {
    num = Number(s);
    if (Number.isNaN(num)) return { error: 'Enter a valid decimal float, Infinity, or NaN.' };
  }

  const buf = new ArrayBuffer(4);
  const view = new DataView(buf);
  view.setFloat32(0, num, false);
  return decodeIeee754Bits(view.getUint32(0, false));
}

export function parseRawToIeee754(raw) {
  const clean = String(raw || '')
    .trim()
    .replace(/[\s_]/g, '')
    .toUpperCase();
  if (!clean) return { error: 'Enter an 8-digit hex value (e.g. 0xC14A0000) or 32 binary bits.' };

  if (clean.startsWith('0X')) {
    const hexBody = clean.slice(2);
    if (!/^[0-9A-F]{1,8}$/.test(hexBody)) {
      return { error: 'Hex value must be 1 to 8 hex digits.' };
    }
    return decodeIeee754Bits(parseInt(hexBody, 16) >>> 0);
  }
  if (/^[01]{32}$/.test(clean)) {
    return decodeIeee754Bits(parseInt(clean, 2) >>> 0);
  }
  if (/^[0-9A-F]{1,8}$/.test(clean)) {
    return decodeIeee754Bits(parseInt(clean, 16) >>> 0);
  }
  return { error: 'Use 8 hex digits (with or without 0x) or exactly 32 binary bits.' };
}

/* -------------------------------------------------------------------------- */
/*  IPv4 Subnet / CIDR Solver                                                 */
/* -------------------------------------------------------------------------- */

export function intToIp(num) {
  const u = num >>> 0;
  return `${(u >>> 24) & 255}.${(u >>> 16) & 255}.${(u >>> 8) & 255}.${u & 255}`;
}

export function parseIpToInt(ipStr) {
  const parts = String(ipStr || '').trim().split('.');
  if (parts.length !== 4) return null;
  let res = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const n = Number(part);
    if (n < 0 || n > 255) return null;
    res = ((res << 8) | n) >>> 0;
  }
  return res >>> 0;
}

export function maskToPrefix(maskStr) {
  const intVal = parseIpToInt(maskStr);
  if (intVal === null) return null;
  const bin = intVal.toString(2).padStart(32, '0');
  if (!/^1*0*$/.test(bin)) return null;
  return bin.indexOf('0') === -1 ? 32 : bin.indexOf('0');
}

function getIpClassAndScope(ipInt) {
  const o1 = (ipInt >>> 24) & 255;
  const o2 = (ipInt >>> 16) & 255;

  let ipClass = 'Class E (Experimental)';
  if (o1 <= 127) ipClass = 'Class A';
  else if (o1 <= 191) ipClass = 'Class B';
  else if (o1 <= 223) ipClass = 'Class C';
  else if (o1 <= 239) ipClass = 'Class D (Multicast)';

  let scope = 'Public';
  if (o1 === 10 || (o1 === 172 && o2 >= 16 && o2 <= 31) || (o1 === 192 && o2 === 168)) {
    scope = 'Private (RFC 1918)';
  } else if (o1 === 127) {
    scope = 'Loopback';
  } else if (o1 === 169 && o2 === 254) {
    scope = 'Link-Local (APIPA)';
  } else if (o1 >= 224 && o1 <= 239) {
    scope = 'Multicast';
  } else if (o1 >= 240) {
    scope = 'Reserved';
  }

  return { ipClass, scope };
}

export function solveSubnet(ipInput, prefixInput) {
  const ipInt = parseIpToInt(ipInput);
  if (ipInt === null) return { error: 'Enter a valid IPv4 address (e.g. 192.168.10.77).' };

  const prefix = Number(prefixInput);
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
    return { error: 'CIDR prefix must be an integer between /0 and /32.' };
  }

  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const wildcard = (~mask) >>> 0;
  const network = (ipInt & mask) >>> 0;
  const broadcast = (network | wildcard) >>> 0;
  const totalAddresses = 2 ** (32 - prefix);

  let usableHosts = Math.max(0, totalAddresses - 2);
  let firstHost = intToIp((network + 1) >>> 0);
  let lastHost = intToIp((broadcast - 1) >>> 0);
  let note = '';

  if (prefix === 32) {
    usableHosts = 1;
    firstHost = intToIp(network);
    lastHost = intToIp(network);
    note = 'Single host route (/32).';
  } else if (prefix === 31) {
    usableHosts = 2;
    firstHost = intToIp(network);
    lastHost = intToIp(broadcast);
    note = 'Point-to-point link (RFC 3021): both addresses are usable.';
  }

  const { ipClass, scope } = getIpClassAndScope(ipInt);
  const ipBin = ipInt.toString(2).padStart(32, '0');
  const maskBin = mask.toString(2).padStart(32, '0');
  const netBin = network.toString(2).padStart(32, '0');

  return {
    ip: intToIp(ipInt),
    prefix,
    cidr: `${intToIp(network)}/${prefix}`,
    mask: intToIp(mask),
    wildcard: intToIp(wildcard),
    network: intToIp(network),
    broadcast: intToIp(broadcast),
    firstHost,
    lastHost,
    totalAddresses,
    usableHosts,
    ipClass,
    scope,
    note,
    ipOctets: [0, 8, 16, 24].map((start) => ipBin.slice(start, start + 8)),
    maskOctets: [0, 8, 16, 24].map((start) => maskBin.slice(start, start + 8)),
    netOctets: [0, 8, 16, 24].map((start) => netBin.slice(start, start + 8)),
    networkInt: network,
  };
}

export function splitSubnet(networkInt, currentPrefix, newPrefix) {
  const diff = newPrefix - currentPrefix;
  if (diff <= 0 || diff > 6) return [];

  const count = 1 << diff;
  const blockSize = 2 ** (32 - newPrefix);
  const list = [];

  for (let i = 0; i < count; i += 1) {
    const net = (networkInt + i * blockSize) >>> 0;
    const bcast = (net + blockSize - 1) >>> 0;
    const usable = newPrefix === 32 ? 1 : newPrefix === 31 ? 2 : Math.max(0, blockSize - 2);
    list.push({
      index: i + 1,
      cidr: `${intToIp(net)}/${newPrefix}`,
      firstHost: newPrefix >= 31 ? intToIp(net) : intToIp((net + 1) >>> 0),
      lastHost: newPrefix >= 31 ? intToIp(bcast) : intToIp((bcast - 1) >>> 0),
      broadcast: intToIp(bcast),
      usableHosts: usable,
    });
  }

  return list;
}