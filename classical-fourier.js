/* Classical multiple Eisenstein series for k_i >= 2.
   See the reduction theorem and the Fourier expansion in chap_MES.tex of
   Multiple Zeta Values. The order is lambda_1 > ... > lambda_r > 0. */
(() => {
  'use strict';

  const factorials = [1n];
  function factorial(k) {
    for (let i = factorials.length; i <= k; i++) factorials.push(factorials[i - 1] * BigInt(i));
    return factorials[k];
  }
  function binomial(n, k) {
    return factorial(n) / (factorial(k) * factorial(n - k));
  }
  function fail(code) {
    const err = new RangeError(
      {
        indices: 'Classical indices must be integers at least 2.',
        degree: 'Choose a degree from 0 to 64.',
        letters: 'Use at most 128 letters in the expanded word.',
        work: 'This expansion exceeds the calculation limit.',
      }[code],
    );
    err.code = code;
    throw err;
  }

  function expand(indices, degree) {
    if (!Array.isArray(indices) || Array.from(indices).some((k) => !Number.isSafeInteger(k) || k < 2))
      fail('indices');
    if (!Number.isInteger(degree) || degree < 0 || degree > 64) fail('degree');
    if (indices.reduce((a, k) => a + k + 1, 0) > 128) fail('letters');
    const S = globalThis.MESScalar;
    const depth = indices.length;
    const emptySeries = () => Array.from({ length: degree + 1 }, () => S.zero());
    let work = 1800000;
    function charge(cost) {
      work -= cost;
      if (work < 0) fail('work');
    }

    // Coefficients of Psi_block at positive powers of q on one lattice row.
    // In the reduction at position j, l_i >= k_i for i != j. The terms
    // with l_j=1 cancel in the reduction theorem.
    function tangent(block) {
      const weight = block.reduce((a, b) => a + b, 0);
      const orders = new Map();
      const l = [...block];
      for (let j = 0; j < block.length; j++) {
        function distribute(i, remaining, factor) {
          charge(1);
          if (i === block.length) {
            const order = remaining + 2;
            const before = l.slice(0, j);
            const after = l.slice(j + 1).reverse();
            const parity = before.reduce((a, b) => a + b, 0) + block[j] + weight;
            const scale = parity % 2 ? -factor : factor;
            const zetas = [before, after].filter((index) => index.length);
            const term = S.term(scale, factorial(order - 1), order, zetas);
            orders.set(order, S.add(orders.get(order) || S.zero(), term));
          } else if (i === j) {
            distribute(i + 1, remaining, factor);
          } else {
            for (let extra = 0; extra <= remaining; extra++) {
              l[i] = block[i] + extra;
              distribute(i + 1, remaining - extra, factor * binomial(l[i] - 1, block[i] - 1));
            }
          }
        }
        distribute(0, block[j] - 2, 1n);
      }
      const series = emptySeries();
      for (const [order, scalar] of orders) {
        for (let n = 1; n <= degree; n++) {
          charge(1 + scalar.size);
          series[n] = S.add(series[n], S.scale(scalar, BigInt(n) ** BigInt(order - 1)));
        }
      }
      return series;
    }

    // Initially all points are on the horizontal ray m=0. Each positive
    // row m carries one (possibly empty) consecutive block at the front.
    let suffixes = Array.from({ length: depth + 1 }, (_, i) => {
      const series = emptySeries();
      series[0] = i === depth ? S.one() : S.term(1, 1, 0, [indices.slice(i)]);
      return series;
    });
    if (!degree || !depth) return suffixes[0];

    const blocks = new Map();
    const rowSeries = Array.from({ length: depth }, (_, i) => {
      const choices = [];
      for (let j = i + 1; j <= depth; j++) {
        const block = indices.slice(i, j);
        const key = block.join(',');
        if (!blocks.has(key)) blocks.set(key, tangent(block));
        choices.push({ end: j, terms: blocks.get(key) });
      }
      return choices;
    });
    for (let m = 1; m <= degree; m++) {
      const next = suffixes.map((series) => series.slice());
      for (let i = 0; i < depth; i++) {
        for (const { end, terms } of rowSeries[i]) {
          for (let n = 1; n * m <= degree; n++) {
            const q = n * m;
            for (let h = 0; h <= degree - q; h++) {
              const tail = suffixes[end][h];
              charge(1 + tail.size * terms[n].size);
              if (tail.size && terms[n].size) next[i][q + h] = S.add(next[i][q + h], S.mul(terms[n], tail));
            }
          }
        }
      }
      suffixes = next;
    }
    return suffixes[0];
  }
  const api = Object.freeze({ expand });
  globalThis.MESClassicalFourier = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})();
