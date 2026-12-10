/* Fourier coefficients of the two word realizations in FormalMESRevisited.tex.
   Arithmetic is exact. A scalar is a rational polynomial in the constants
   supplied by MESMZV or MESBeta and in -2πi. */
(() => {
  'use strict';
  const limits = Object.freeze({ degree: 64, letters: 128, work: 1800000 });
  const messages = Object.freeze({
    indices: ['Enter nonnegative integer indices.', '添字には非負整数を入力してください。'],
    degree: ['Choose a degree from 0 to 64.', '次数は 0 から 64 までの整数を選んでください。'],
    letters: [
      'The expanded word may contain at most 128 letters.',
      '展開した語の長さの上限は 128 文字です。',
    ],
    work: [
      'This expansion exceeds the calculation limit. Reduce the degree or the length of the index.',
      '計算量の上限を超えました。次数または添字の長さを小さくしてください。',
    ],
    kind: ['Unknown realization.', '指定された実現はありません。'],
  });

  function fail(code) {
    const error = new RangeError(messages[code][0]);
    error.code = code;
    throw error;
  }

  const factorials = [1n];
  function factorial(n) {
    while (factorials.length <= n) {
      const i = factorials.length;
      factorials.push(factorials[i - 1] * BigInt(i));
    }
    return factorials[n];
  }

  // In the exponent sum_{i<=j} n_i m_j, choosing the next pair adds
  // (n_1+...+n_j)m_j. States with the same degree and cumulative n can
  // therefore be combined before the next pair is chosen.
  function divisorCoefficients(word, degree, charge) {
    const blocks = Array.from(word.matchAll(/(x+)(y+)/g), (m) => [m[1].length - 1, m[2].length - 1]);
    const counts = Array(degree + 1).fill(0n);
    const denominator = blocks.reduce((d, [a, b]) => d * factorial(a) * factorial(b), 1n);
    const powers = new Map();
    function power(n, k) {
      if (k === 0) return 1n;
      if (!powers.has(k)) powers.set(k, Array(degree + 1));
      const row = powers.get(k);
      return row[n] ?? (row[n] = BigInt(n) ** BigInt(k));
    }
    const stride = degree + 1;
    let states = new Map([[0, 1n]]);
    for (let j = 0; j < blocks.length && states.size; j++) {
      const [a, b] = blocks[j];
      const rest = blocks.length - 1 - j;
      const next = new Map();
      for (const [key, count] of states) {
        const sum = Math.floor(key / stride),
          prevN = key % stride;
        for (let n = 1; ; n++) {
          const cumulative = prevN + n;
          const bound = degree - rest * cumulative - (rest * (rest + 1)) / 2;
          if (sum + cumulative > bound) break;
          const base = count * power(n, a);
          for (let m = 1, q = sum + cumulative; q <= bound; m++, q += cumulative) {
            charge(1);
            const contribution = base * power(m, b);
            if (!rest) counts[q] += contribution;
            else {
              const state = q * stride + cumulative;
              next.set(state, (next.get(state) || 0n) + contribution);
            }
          }
        }
      }
      states = next;
    }
    return { counts, denominator };
  }

  // Group subsequences by their retained word. The left gap factor between
  // positions i and j depends on these positions alone.
  function cutWeights(word, gap, S, charge) {
    const marked = 'y' + word + 'x';
    const last = marked.length - 1;
    const tails = Array(last + 1);
    tails[last] = new Map([['', S.one()]]);
    for (let i = last - 1; i >= 0; i--) {
      const weights = new Map();
      for (let j = i + 1; j <= last; j++) {
        const empty = j === i + 1;
        if (!empty && marked[i] === marked[j]) continue;
        const factor = empty ? null : gap(marked[i], marked.slice(i + 1, j), marked[j]);
        if (factor && !factor.size) continue;
        for (const [suffix, value] of tails[j]) {
          charge(1 + (factor ? value.size * factor.size : 0));
          const retained = j === last ? '' : marked[j] + suffix;
          const contribution = empty ? value : S.mul(factor, value);
          const sum = weights.has(retained) ? S.add(weights.get(retained), contribution) : contribution;
          if (sum.size) weights.set(retained, sum);
          else weights.delete(retained);
        }
      }
      tails[i] = weights;
    }
    return tails[0];
  }

  function expand(indices, degree, kind = 'bi-series') {
    if (!Array.isArray(indices) || Array.from(indices).some((k) => !Number.isSafeInteger(k) || k < 0))
      fail('indices');
    if (!Number.isInteger(degree) || degree < 0 || degree > limits.degree) fail('degree');
    if (indices.reduce((n, k) => n + k + 1, 0) > limits.letters) fail('letters');
    if (!['bi-series', 'combinatorial', 'symbolic'].includes(kind)) fail('kind');
    // On classical indices the lattice-row formula uses convergent MZVs
    // directly. A block with many large entries may be cheaper by cuts.
    if (
      kind === 'bi-series' &&
      indices.length > 1 &&
      indices.every((k) => k >= 2) &&
      globalThis.MESClassicalFourier
    ) {
      try {
        return globalThis.MESClassicalFourier.expand(indices, degree);
      } catch (error) {
        if (error.code !== 'work') throw error;
      }
    }
    const word = indices.map((k) => 'x'.repeat(k) + 'y').join('');
    const S = globalThis.MESScalar;
    const A = globalThis.FormalAlgebra;
    const M = globalThis.MESMZV;
    const bi = kind === 'bi-series';
    const result = Array.from({ length: degree + 1 }, () => S.zero());
    if (!word) {
      result[0] = S.one();
      return result;
    }
    let budget = limits.work;
    function charge(amount = 1) {
      budget -= amount;
      if (budget < 0) fail('work');
    }
    const constants = new Map();
    function phi(v) {
      if (constants.has(v)) return constants.get(v);
      let out = S.zero();
      if (bi) out = M.zeta(v, charge);
      else {
        for (const { word: w, n, d } of M.regularize(v, charge)) {
          const value = globalThis.MESBeta.value(w, kind === 'symbolic');
          charge(1 + out.size + value.size);
          out = S.add(out, S.scale(value, n, d));
        }
      }
      constants.set(v, out);
      return out;
    }
    // For c=lambda/2, eta_c(I(y;v;x)) is c^r/r! on (xy)^r and
    // zero elsewhere. Regularization sends a word outside H^0 to zero
    // or to words containing xx or yy. In the recurrence for I(x;v;y)
    // only n=0 and z=(xy)^j survive under eta. A nonempty d leaves
    // an inner word starting in x, whose evaluation is zero. Thus
    // on reversed alternating words the remaining coefficients are those
    // of the reciprocal of exp(c t).
    function etaGap(a, v) {
      const forward = a === 'y';
      if (!(forward ? /^(xy)+$/ : /^(yx)+$/).test(v)) return S.zero();
      const r = v.length / 2;
      return S.term(!forward && r % 2 ? -1 : 1, 2n ** BigInt(r) * factorial(r), bi ? r : 0);
    }
    const tildeValues = new Map();
    function tildeOnH0(v) {
      if (tildeValues.has(v)) return tildeValues.get(v);
      let sum = S.zero();
      for (const [right, factor] of cutWeights(v, etaGap, S, charge)) {
        const value = phi(right);
        charge(1 + value.size * factor.size);
        sum = S.add(sum, S.mul(factor, value));
      }
      if (A.weight(v) % 2) sum = S.scale(sum, -1);
      tildeValues.set(v, sum);
      return sum;
    }
    const gaps = new Map();
    function gap(a, v) {
      if (!v.includes('xy') && !v.includes('yx')) return S.zero();
      if (a === 'y') return phi(v);
      if (gaps.has(v)) return gaps.get(v);
      const reversed = Array.from(v).reverse().join('');
      let value = S.zero();
      for (const { word: w, n, d } of M.regularize(reversed, charge)) {
        value = S.add(value, S.scale(tildeOnH0(w), n, d));
      }
      gaps.set(v, value);
      return value;
    }
    // For one x-run followed by one y-run every proper nonempty cut
    // has either a pure gap or a reversed gap of the form y^p x^q.
    const divisors = new Map();
    for (const { word: w, n, d } of M.regularize(word, charge)) {
      const constant = w ? phi(w) : S.one();
      result[0] = S.add(result[0], S.scale(constant, n, d));
      if (!degree || !w) continue;
      const weights = /^x+y+$/.test(w) ? new Map([[w, S.one()]]) : cutWeights(w, gap, S, charge);
      for (const [right, factor] of weights) {
        if (!right) continue;
        const depth = (right.match(/xy/g) || []).length;
        if ((depth * (depth + 1)) / 2 > degree) continue;
        if (!divisors.has(right)) divisors.set(right, divisorCoefficients(right, degree, charge));
        const { counts, denominator } = divisors.get(right);
        const scalar = S.mul(S.term(n, d * denominator, bi ? A.weight(right) : 0), factor);
        for (let j = 1; j <= degree; j++) {
          if (!counts[j]) continue;
          charge(1 + scalar.size);
          result[j] = S.add(result[j], S.scale(scalar, counts[j]));
        }
      }
    }
    return result;
  }
  const api = Object.freeze({ expand, limits, messages });
  globalThis.MESFourier = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})();
