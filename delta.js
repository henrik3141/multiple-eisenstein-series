// Lowering derivation from the cyclic run lengths of yux (def:sl2).
(() => {
  'use strict';

  function delta(input) {
    const word = input === '1' ? '' : input;
    if (typeof word !== 'string' || /[^xy]/u.test(word)) throw new TypeError('Expected a word in x and y.');
    const runs = ('y' + word + 'x').match(/y+|x+/g).map((run) => run.length);
    const count = runs.length;
    // Store four times the coefficient. All terms have denominator dividing 4.
    const quarters = new Map();
    for (let t = 0; t < count; t++) {
      const left = (t + count - 1) % count,
        next = (t + 1) % count;
      const right = (t + 2) % count,
        farRight = (t + 3) % count;
      const base = runs.slice(),
        sign = t % 2 ? 1 : -1;
      base[t]--;
      base[next]--;

      function add(fourths, extra = []) {
        const n = base.slice();
        for (const j of extra) n[j]--;
        if (n[0] < 1 || n[count - 1] < 1 || n.some((k) => k < 0)) return;
        const result = n
          .map((k, i) => (i % 2 ? 'x' : 'y').repeat(k))
          .join('')
          .slice(1, -1);
        quarters.set(result, (quarters.get(result) || 0) + sign * fourths);
      }

      const a = runs[t],
        b = runs[next];
      if (a >= 2 && b >= 2) add(4);
      else if (a === 2 && b === 1) add(-2, [t]);
      else if (a === 1 && b === 2) add(-2, [next]);
      else if (a === 1 && b === 1) {
        if (runs[left] >= 2) add(2, [left]);
        if (runs[right] >= 2) add(2, [right]);
        if (runs[right] === 1 && runs[farRight] === 1) add(1, [right, farRight]);
      }
    }
    return [...quarters].filter(([, c]) => c !== 0).map(([w, c]) => ({ word: w, coefficient: c / 4 }));
  }

  globalThis.MESDelta = delta;
  if (typeof module === 'object' && module.exports) module.exports = delta;
})();
