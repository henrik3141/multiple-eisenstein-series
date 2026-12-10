// Constant term of the bi-multiple Eisenstein series, in the x,y presentation.
(() => {
  'use strict';

  const S = globalThis.MESScalar;
  const A = globalThis.FormalAlgebra;

  function binomial(n, k) {
    let result = 1n;
    const count = Math.min(k, n - k);
    for (let i = 1; i <= count; i++) {
      result = (result * BigInt(n - i + 1)) / BigInt(i);
    }
    return result;
  }

  // The polynomial theorem gives the projection (H,*) -> H^0 at x=y=0.
  // A run x^k y^(m+1) absorbs p_i initial y's and q_i terminal x's.
  function workBudget(onWork) {
    let remaining = 320000;
    return (cost = 1) => {
      if (onWork) onWork(cost);
      remaining -= cost;
      if (remaining < 0) {
        const error = new RangeError('This regularization exceeds the calculation budget.');
        error.code = 'work';
        throw error;
      }
    };
  }

  function regularize(input, charge = workBudget()) {
    const word = input === '1' ? '' : input;
    if (typeof word !== 'string' || /[^xy]/u.test(word)) throw new TypeError('Expected a word in x and y.');
    if (!word || (word[0] === 'x' && word.endsWith('y'))) return [{ word, n: 1n, d: 1n }];
    const first = word.indexOf('x');
    const last = word.lastIndexOf('y');
    if (first < 0 || last < first) return [];
    const p = first,
      q = word.length - 1 - last;
    const blocks = Array.from(word.slice(first, last + 1).matchAll(/(x+)(y+)/g), (match) => [
      match[1].length,
      match[2].length,
    ]);
    const terms = [];
    function distribute(block, ysLeft, xsLeft, prefix, coefficient) {
      const [xs, ys] = blocks[block];
      const finalBlock = block === blocks.length - 1;
      for (let j = finalBlock ? ysLeft : 0; j <= ysLeft; j++) {
        for (let k = finalBlock ? xsLeft : 0; k <= xsLeft; k++) {
          charge(blocks.length + 1);
          const next = prefix + 'x'.repeat(xs + k) + 'y'.repeat(ys + j);
          const factor = coefficient * binomial(ys - 1 + j, j) * binomial(xs - 1 + k, k);
          if (finalBlock) terms.push({ word: next, n: factor, d: 1n });
          else distribute(block + 1, ysLeft - j, xsLeft - k, next, factor);
        }
      }
    }
    distribute(0, p, q, '', (p + q) % 2 === 0 ? 1n : -1n);
    return terms;
  }

  // Cache by the number of stored monomials, including one slot for a zero.
  const cache = new Map();
  let slots = 0;
  function remember(key, value) {
    const size = Math.max(1, value.size);
    if (size > 12000) return value;
    while (slots + size > 12000) {
      const first = cache.keys().next().value;
      slots -= Math.max(1, cache.get(first).size);
      cache.delete(first);
    }
    cache.set(key, value);
    slots += size;
    return value;
  }

  // Remove one leading 1. At T=0 its product with the remaining word is zero.
  // In the shuffle case insert y into x^(k-1)y, the iterated-integral word.
  // In the harmonic case use index insertions and all merges with the 1.
  function regularizedMZV(indices, shuffle, charge) {
    if (!indices.length) return S.one();
    if (indices[0] >= 2) return S.term(1, 1, 0, [indices]);
    if (indices.length === 1 || (shuffle && indices.every((k) => k === 1))) return S.zero();
    const target = indices.join(',');
    const key = (shuffle ? 's:' : 'h:') + target;
    if (cache.has(key)) return cache.get(key);
    const tail = indices.slice(1),
      contributions = new Map();
    function collect(tuple) {
      charge(tuple.length);
      const k = tuple.join(',');
      const old = contributions.get(k);
      if (old) old.count += 1n;
      else contributions.set(k, { tuple, count: 1n });
    }

    for (let i = 0; i < tail.length; i++) {
      const left = tail.slice(0, i),
        right = tail.slice(i + 1),
        k = tail[i];
      if (shuffle) {
        for (let a = 0; a < k; a++) collect([...left, a + 1, k - a, ...right]);
      } else {
        collect([...left, 1, k, ...right]);
        collect([...left, k + 1, ...right]);
      }
    }
    collect([...tail, 1]);
    const leadingCoefficient = contributions.get(target).count;
    contributions.delete(target);
    let other = S.zero();
    for (const { tuple, count } of contributions.values()) {
      const value = regularizedMZV(tuple, shuffle, charge);
      charge(other.size + value.size + 1);
      other = S.add(other, S.scale(value, count));
    }
    return remember(key, S.scale(other, -1n, leadingCoefficient));
  }

  // The split w=uv requires u in H^0 without xx and v in H^0 without yy.
  function onAdmissibleWord(word, charge) {
    if (!word) return S.one();
    let total = S.zero();
    const firstXX = word.indexOf('xx'),
      lastYY = word.lastIndexOf('yy');
    const latest = firstXX < 0 ? word.length : firstXX + 1;
    for (let cut = lastYY + 1; cut <= latest; cut++) {
      if (cut && cut < word.length && (word[cut - 1] !== 'y' || word[cut] !== 'x')) continue;
      charge(word.length);
      const left = A.toIndices(A.reflection(word.slice(0, cut)));
      const right = A.toIndices(word.slice(cut));
      const first = regularizedMZV(left, true, charge);
      if (first.size) {
        const last = regularizedMZV(right, false, charge);
        charge(total.size + first.size * last.size);
        total = S.add(total, S.mul(first, last));
      }
    }
    return total;
  }

  function zeta(input, onWork) {
    const word = input === '1' ? '' : input;
    if (typeof word !== 'string') throw new TypeError('Expected a word in x and y.');
    const key = 'z:' + word;
    if (!cache.has(key)) {
      let value = S.zero();
      const charge = workBudget(onWork);
      for (const { word: admissible, n, d } of regularize(word, charge)) {
        const evaluated = onAdmissibleWord(admissible, charge);
        charge(value.size + evaluated.size + 1);
        value = S.add(value, S.scale(evaluated, n, d));
      }
      remember(key, value);
      return new Map(Array.from(value, ([k, pair]) => [k, [...pair]]));
    }
    return new Map(Array.from(cache.get(key), ([k, pair]) => [k, [...pair]]));
  }

  const api = Object.freeze({ regularize, zeta });
  globalThis.MESMZV = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})();
