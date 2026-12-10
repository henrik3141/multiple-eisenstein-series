(() => {
  'use strict';

  const maxExponent = 64;
  let divisorSeries;

  function series() {
    if (divisorSeries) return divisorSeries;
    const count = new Int32Array(maxExponent + 1);
    const sum = new Int32Array(maxExponent + 1);
    const twoParts = new Int32Array(maxExponent + 1);
    for (let part = 1; part <= maxExponent; part++) {
      // Add an arbitrary positive number of the new, larger part to a
      // partition with exactly one smaller part size.
      for (let used = part; used <= maxExponent; used += part) {
        for (let n = used + 1; n <= maxExponent; n++) twoParts[n] += count[n - used];
      }
      for (let n = part; n <= maxExponent; n += part) {
        count[n]++;
        sum[n] += part;
      }
    }
    divisorSeries = { count, sum, twoParts };
    return divisorSeries;
  }

  // numerator/denominator times pi^piPower. Includes the constant terms.
  function coefficient(id, word, n) {
    if (!['combinatorial', 'bi-series'].includes(id) || !['xxy', 'xyxy'].includes(word)) {
      throw new TypeError('Choose one of the two series and one of its example words.');
    }
    if (!Number.isInteger(n) || n < 0 || n > maxExponent)
      throw new RangeError('Use an exponent from 0 to 64.');
    const bi = id === 'bi-series';
    const single = word === 'xxy';
    if (n === 0) {
      const [numerator, denominator] = bi ? (single ? [1, 6] : [-1, 12]) : single ? [-1, 24] : [1, 48];
      return { numerator, denominator, piPower: bi ? 2 : 0 };
    }
    const { count, sum, twoParts } = series();
    let numerator,
      denominator = 1;
    if (single) numerator = (bi ? -4 : 1) * sum[n];
    else if (bi) numerator = 2 * count[n] - 4 * twoParts[n];
    else {
      numerator = 2 * twoParts[n] - count[n];
      if (numerator % 2 === 0) numerator /= 2;
      else denominator = 2;
    }
    return { numerator, denominator, piPower: bi ? 2 : 0 };
  }

  function insertions(f, word) {
    if (typeof word !== 'string' || /[^xy]/u.test(word) || word.length > 12)
      throw new RangeError('Use up to 12 letters x and y.');
    if (f !== 'x+y' && f !== 'xy') throw new TypeError('Choose x + y or xy.');
    const total = new Map();
    const places = [];
    const extended = 'y' + word + 'x';
    for (let i = 0; i <= word.length; i++) {
      const gap = extended.slice(i, i + 2);
      if (gap[0] === gap[1]) continue;
      const forward = gap === 'yx';
      const words = f === 'x+y' ? ['x', 'y'] : [forward ? 'xy' : 'yx'];
      const coefficient = forward ? 1 : -1;
      const value = words.map((v) => {
        const w = word.slice(0, i) + v + word.slice(i);
        const c = (total.get(w) || 0) + coefficient;
        if (c) total.set(w, c);
        else total.delete(w);
        return { word: w, coefficient };
      });
      places.push({ position: i, gap, value });
    }
    return { places, value: Array.from(total, ([word, coefficient]) => ({ word, coefficient })) };
  }

  const API = Object.freeze({ coefficient, insertions, maxExponent });
  if (typeof module === 'object' && module.exports) module.exports = API;
  if (typeof window === 'undefined') return;
  window.MESStructureExamples=API;
})();
