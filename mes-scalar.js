// Exact coefficients in powers of -2πi and products of convergent MZVs.
(() => {
  'use strict';
  function gcd(a, b) {
    while (b) [a, b] = [b, a % b];
    return a < 0n ? -a : a;
  }
  function put(map, key, n, d) {
    if (!d) throw new RangeError('Zero denominator.');
    if (!n) return;
    const old = map.get(key);
    if (old) [n, d] = [n * old[1] + old[0] * d, d * old[1]];
    if (!n) {
      map.delete(key);
      return;
    }
    const divisor = gcd(n, d) * (d < 0n ? -1n : 1n);
    map.set(key, [n / divisor, d / divisor]);
  }
  function key(p, factors) {
    return JSON.stringify([
      p,
      [...factors].sort((a, b) => a.length - b.length || String(a).localeCompare(String(b), 'en')),
    ]);
  }
  function term(num, den = 1, p = 0, factors = []) {
    const result = new Map();
    put(result, key(p, factors), BigInt(num), BigInt(den));
    return result;
  }
  function add(a, b) {
    const result = new Map(a);
    for (const [k, [n, d]] of b) put(result, k, n, d);
    return result;
  }
  function mul(a, b) {
    const result = new Map();
    for (const [k, [n, d]] of a) {
      const [p, f] = JSON.parse(k);
      for (const [l, [m, e]] of b) {
        const [q, g] = JSON.parse(l);
        put(result, key(p + q, [...f, ...g]), n * m, d * e);
      }
    }
    return result;
  }
  function scale(a, num, den = 1) {
    const result = new Map();
    const c = BigInt(num),
      e = BigInt(den);
    for (const [k, [n, d]] of a) put(result, k, n * c, d * e);
    return result;
  }
  function tex(expr) {
    if (!expr.size) return '0';
    const parts = [...expr].map(([k, [n, d]]) => ({ k, n, d, monomial: JSON.parse(k) }));
    parts.sort((a, b) => a.monomial[0] - b.monomial[0] || a.k.localeCompare(b.k, 'en'));
    return parts
      .map(({ n, d, monomial: [p, indices] }, i) => {
        const magnitude = n < 0n ? -n : n;
        const factors = [];
        if (p) factors.push(p === 1 ? '(-2\\pi i)' : '(-2\\pi i)^{' + p + '}');
        for (const idx of indices)
          factors.push(
            typeof idx === 'string'
              ? '\\beta(' +
                  idx.replace(/x+|y+/g, (r) => (r.length === 1 ? r : r[0] + '^{' + r.length + '}')) +
                  ')'
              : '\\zeta(' + idx.join(',') + ')',
          );
        const c =
          d !== 1n
            ? '\\tfrac{' + magnitude + '}{' + d + '}'
            : magnitude === 1n && factors.length
              ? ''
              : String(magnitude);
        return (n < 0n ? '-' : i ? '+' : '') + c + factors.join('\\,');
      })
      .join('');
  }
  const api = { zero: () => new Map(), one: () => term(1), term, add, mul, scale, tex };
  globalThis.MESScalar = Object.freeze(api);
  if (typeof module === 'object' && module.exports) module.exports = api;
})();
