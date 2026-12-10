// Bachmann, Kanno and Maesaka, arXiv:2602.08176v2, Theorem D(ii).
// Here z_k = x^(k-1)y and n_1 > ... > n_r > 0 in the corresponding zeta sum.
(() => {
  'use strict';

  const limits = Object.freeze({ weight: 128, work: 450000 });
  function fail(code) {
    const error = new RangeError(code === 'work' ? 'Calculation limit exceeded.' : 'Invalid index.');
    error.code = code;
    throw error;
  }

  function checkedWord(indices, allowOnes) {
    if (!Array.isArray(indices)) fail('index');
    let weight = 0;
    for (let i = 0; i < indices.length; i++) {
      const k = indices[i];
      if (!Number.isSafeInteger(k) || k < (allowOnes && i > 0 ? 1 : 2)) fail('index');
      weight += k;
      if (weight > limits.weight) fail('work');
    }
    return indices.map((k) => 'x'.repeat(k - 1) + 'y').join('');
  }

  function add(sum, word, coefficient) {
    const value = (sum.get(word) || 0n) + coefficient;
    if (value) sum.set(word, value);
    else sum.delete(word);
  }

  function terms(sum) {
    const result = Array.from(sum, ([word, coefficient]) => ({
      indices: Array.from(word.matchAll(/x*y/g), ([block]) => block.length),
      coefficient,
    }));
    return result.sort((a, b) => {
      if (a.indices.length !== b.indices.length) return a.indices.length - b.indices.length;
      for (let i = 0; i < a.indices.length; i++) {
        if (a.indices[i] !== b.indices[i]) return b.indices[i] - a.indices[i];
      }
      return 0;
    });
  }

  function budget() {
    let remaining = limits.work;
    return (cost = 1) => {
      remaining -= cost;
      if (remaining < 0) fail('work');
    };
  }

  // BKM Definition 4.1. Removing two adjacent unit runs selects a pair in A.
  // Decrementing one longer run selects a position in B.
  function dropOperator(charge) {
    const cache = new Map();
    function drop(word) {
      if (!word.includes('yy')) return new Map([[word, 1n]]);
      if (cache.has(word)) return cache.get(word);
      const runs = Array.from(word.matchAll(/x+|y+/g), ([run]) => run.length);
      const transitions = new Map();
      function enumerate(evenOdd) {
        const next = [];
        function visit(i, removed, sign) {
          charge();
          if (i === runs.length) {
            if (removed < (evenOdd ? 1 : 2)) return;
            const key = next.join(',');
            let entry = transitions.get(key);
            if (!entry) {
              charge(runs.length);
              const rest = next.map((length, j) => (j % 2 ? 'y' : 'x').repeat(length)).join('');
              entry = { rest, removed, x: 0n, z: 0n };
              transitions.set(key, entry);
            }
            // sign = (-1)^#B. The first two sums carry its negative.
            if (evenOdd) entry.x -= sign;
            if (removed >= 2) entry.z += evenOdd ? -sign : sign;
            return;
          }
          // One-based pairs {2j,2j+1} or {2j-1,2j}, respectively.
          const paired = i + 1 < runs.length && (!evenOdd || i !== 0);
          const length = paired ? 2 : 1;
          const start = next.length;
          next.push(runs[i]);
          if (paired) next.push(runs[i + 1]);
          visit(i + length, removed, sign);
          for (let j = 0; j < length; j++) {
            if (runs[i + j] === 1) continue;
            next[start + j]--;
            visit(i + length, removed + 1, -sign);
            next[start + j]++;
          }
          next.length = start;
          if (paired && runs[i] === 1 && runs[i + 1] === 1) {
            visit(i + 2, removed + 2, sign);
          }
        }
        visit(0, 0, 1n);
      }
      enumerate(true);
      enumerate(false);
      const sum = new Map();
      for (const { rest, removed, x, z } of transitions.values()) {
        if (!x && !z) continue;
        const xPrefix = 'x'.repeat(removed);
        const zPrefix = xPrefix.slice(1) + 'y';
        const expansion = drop(rest);
        charge(2 * expansion.size + 1);
        for (const [suffix, coefficient] of expansion) {
          if (x) add(sum, xPrefix + suffix, x * coefficient);
          if (z) add(sum, zPrefix + suffix, z * coefficient);
        }
      }
      cache.set(word, sum);
      return sum;
    }
    return drop;
  }

  // In w shuffle xy choose the two places for x and y. In w * z_2 insert
  // the index 2 at a block boundary or merge it with one existing index.
  function doubleShuffle(word) {
    const sum = new Map();
    for (let i = 0; i <= word.length; i++) {
      for (let j = i; j <= word.length; j++) {
        add(sum, word.slice(0, i) + 'x' + word.slice(i, j) + 'y' + word.slice(j), 1n);
      }
      if (i > 0 && word[i - 1] !== 'y') continue;
      add(sum, word.slice(0, i) + 'xy' + word.slice(i), -1n);
      if (i < word.length) add(sum, word.slice(0, i) + 'xx' + word.slice(i), -1n);
    }
    return sum;
  }

  function evaluate(indices) {
    const word = checkedWord(indices, false);
    const before = doubleShuffle(word);
    const result = new Map();
    const r = indices.length;
    if (r === 1) {
      // BKM, depth-one example following Theorem D.
      const k = indices[0];
      add(result, 'x'.repeat(k + 1) + 'y', BigInt(2 * k - 1));
      for (let j = 2; j <= k; j++) {
        add(result, 'x'.repeat(k - j + 1) + 'y' + 'x'.repeat(j - 1) + 'y', -BigInt(k + j - 1));
      }
      add(result, 'xy' + word, -1n);
    } else if (r && indices.every((k) => k === 2)) {
      // BKM, repeated-two example: 3(w * z_2) - (r+1)(2r+3) z_2^(r+1).
      add(result, word + 'xy', -2n * BigInt(r) * BigInt(r + 1));
      for (let i = 0; i < r; i++) {
        add(result, word.slice(0, 2 * i) + 'xx' + word.slice(2 * i), 3n);
      }
    } else {
      const charge = budget();
      const drop = dropOperator(charge);
      for (const [input, multiplier] of before) {
        const expansion = drop(input);
        charge(expansion.size);
        for (const [output, coefficient] of expansion) add(result, output, multiplier * coefficient);
      }
    }
    return { terms: terms(result), beforeDrop: terms(before) };
  }

  function drop1(indices) {
    const word = checkedWord(indices, true);
    return terms(dropOperator(budget())(word));
  }

  const api = Object.freeze({ evaluate, drop1, limits });
  globalThis.MESClassicalDerivative = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})();
