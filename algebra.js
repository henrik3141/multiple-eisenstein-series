/* The word product, formal iterated integrals and cuts in
   Formal multiple Eisenstein series revisited. No browser dependencies. */
(() => {
  'use strict';

  const engineLimits = Object.freeze({
    product: 24,
    integral: 14,
    coproduct: 16,
    cacheTerms: 32000,
    work: 2000000,
  });
  const limits = Object.freeze({
    product: engineLimits.product,
    integral: 8,
    coproduct: engineLimits.coproduct,
  });
  const one = new Map([['', 1n]]);
  const zero = new Map();
  const monomial = (word) => new Map([[word, 1n]]);

  function readWord(word) {
    if (word === '1') return '';
    if (typeof word !== 'string' || /[^xy]/u.test(word)) {
      throw new TypeError('Enter a word in x and y, or 1 for the empty word.');
    }
    return word;
  }

  function boundedWord(input, limit) {
    const word = readWord(input);
    if (word.length > limit) throw new RangeError('Use at most ' + limit + ' letters for this calculation.');
    return word;
  }

  function productInputs(a, b) {
    const u = readWord(a);
    const v = readWord(b);
    if (u.length + v.length > engineLimits.product) {
      throw new RangeError('Use at most ' + engineLimits.product + ' letters across the two words.');
    }
    return [u, v];
  }

  function checkEndpoint(letter) {
    if (letter !== 'x' && letter !== 'y') throw new TypeError('Choose x or y for each endpoint.');
  }

  function add(out, word, coefficient) {
    const total = (out.get(word) || 0n) + coefficient;
    if (total === 0n) out.delete(word);
    else out.set(word, total);
  }

  function accumulate(out, terms, scale = 1n, prefix = '', suffix = '') {
    for (const [word, coefficient] of terms) {
      add(out, prefix + word + suffix, scale * coefficient);
    }
  }

  function integer(value) {
    const result = Number(value);
    if (!Number.isSafeInteger(result))
      throw new RangeError('The coefficient is too large to display exactly.');
    return result;
  }

  function terms(poly) {
    return Array.from(poly, ([word, coefficient]) => ({ word, coefficient: integer(coefficient) }));
  }

  function choose(n, k) {
    let value = 1n;
    for (let j = 1; j <= Math.min(k, n - k); j++) {
      value = (value * BigInt(n - j + 1)) / BigInt(j);
    }
    return value;
  }

  // The contribution with factor f and inner word t is −f * I(x;t;y).
  function recursion(word) {
    if (!word) return [];
    const extended = word + 'y';
    const ell = extended.indexOf('y');
    const v = extended.slice(ell + 1);
    const steps = [];
    for (let p = 0; p <= v.length; p++) {
      if (p && v[p - 1] !== 'y') continue;
      const z = v.slice(0, p);
      const remainder = v.slice(p);

      function split(k, suffix, emptyBlock) {
        for (let n = 0; n <= ell + k; n++) {
          if (emptyBlock && !z && n === 0) continue;
          const innerWithY = 'x'.repeat(ell + k - n) + 'y' + suffix;
          steps.push({ factor: z + 'x'.repeat(n), inner: innerWithY.slice(0, -1) });
        }
      }

      split(0, remainder, true);
      if (remainder.startsWith('x')) {
        const k = remainder.indexOf('y');
        split(k, remainder.slice(k + 1), false);
      }
    }
    return steps;
  }

  // Charge each cached polynomial by its number of monomials. A new input
  // can reuse previous products, intervals, derivatives and coproduct tails.
  const memo = new Map();
  let cacheTerms = 0;

  function lookup(key) {
    const entry = memo.get(key);
    if (!entry) return undefined;
    memo.delete(key);
    memo.set(key, entry);
    return entry.value;
  }

  function remember(key, value, size = value.size) {
    const cost = 1 + size;
    if (cost <= engineLimits.cacheTerms) {
      while (cacheTerms + cost > engineLimits.cacheTerms) {
        const oldest = memo.keys().next().value;
        cacheTerms -= memo.get(oldest).cost;
        memo.delete(oldest);
      }
      memo.set(key, { value, cost });
      cacheTerms += cost;
    }
    return value;
  }

  function evaluator() {
    let remaining = engineLimits.work;
    function charge(cost) {
      remaining -= cost;
      if (remaining < 0) throw new RangeError('This expansion is too large. Try a shorter word.');
    }

    function collect(out, poly, scale = 1n, prefix = '', suffix = '') {
      charge(1 + poly.size);
      accumulate(out, poly, scale, prefix, suffix);
    }

    function dividedDerivative(word, order) {
      if (!order) return monomial(word);
      const key = 'd:' + word + ':' + order;
      const cached = lookup(key);
      if (cached) return cached;
      const value = new Map();
      for (const [w, coefficient] of dividedDerivative(word, order - 1)) {
        charge(1 + w.length);
        for (let j = 0; j < w.length; j++) {
          if (w[j] === 'x') add(value, w.slice(0, j) + 'x' + w.slice(j), coefficient);
        }
      }
      for (const [w, c] of value) value.set(w, c / BigInt(order));
      return remember(key, value);
    }

    function multiply(a, b) {
      if (!a.size || !b.size) return zero;
      if (a === one) return b;
      if (b === one) return a;
      const value = new Map();
      for (const [u, cu] of a) {
        for (const [v, cv] of b) collect(value, product(u, v), cu * cv);
      }
      return value;
    }

    function visitProductParts(left, right, emit) {
      if (!left || !right) {
        emit({ kind: 'unit' }, monomial(left || right));
        return;
      }
      if (left.endsWith('y') && right.endsWith('y')) {
        const k = left.indexOf('y');
        const l = right.indexOf('y');
        const u = left.slice(k + 1);
        const v = right.slice(l + 1);
        function branch(kind, prefix, a, b) {
          emit({ kind, prefix, u: a, v: b }, product(a, b), 1n, prefix);
        }
        branch('left', left.slice(0, k + 1), u, right);
        branch('right', right.slice(0, l + 1), left, v);
        if (k && l) branch('merge', 'x'.repeat(k + l) + 'y', u, v);
        return;
      }

      // Write the inputs as u x^p and v x^q with u,v ending in y or empty.
      const u = left.slice(0, left.lastIndexOf('y') + 1);
      const v = right.slice(0, right.lastIndexOf('y') + 1);
      const p = left.length - u.length;
      const q = right.length - v.length;
      for (let i = 0; i <= p; i++) {
        for (let j = 0; j <= q; j++) {
          const tail = p + q - i - j;
          const binomial = choose(tail, p - i);
          const body = multiply(dividedDerivative(u, j), dividedDerivative(v, i));
          if (body.size === 0) continue;
          const description = { kind: 'extension', u, v, p, q, i, j, tail, binomial: integer(binomial) };
          emit(description, body, binomial, '', 'x'.repeat(tail));
        }
      }
    }

    function productParts(u, v) {
      const parts = [];
      visitProductParts(u, v, (description, poly, scale, prefix, suffix) => {
        const value = new Map();
        collect(value, poly, scale, prefix, suffix);
        parts.push({ ...description, value });
      });
      return parts;
    }

    function product(u, v) {
      if (!u || !v) return monomial(u || v);
      const key = 'p:' + (u <= v ? u + ':' + v : v + ':' + u);
      const cached = lookup(key);
      if (cached) return cached;
      const value = new Map();
      visitProductParts(u, v, (_, poly, scale, prefix, suffix) =>
        collect(value, poly, scale, prefix, suffix),
      );
      return remember(key, value);
    }

    function interval(a, word, b) {
      if (!word) return one;
      if (a === b) return zero;
      if (a === 'y') return monomial(word);
      const key = 'i:' + word;
      const cached = lookup(key);
      if (cached) return cached;
      const value = new Map();
      for (const { factor, inner } of recursion(word)) {
        const innerValue = interval('x', inner, 'y');
        for (const [w, c] of innerValue) collect(value, product(factor, w), -c);
      }
      return remember(key, value);
    }

    function cut(word, kept) {
      const marked = 'y' + word + 'x';
      let previous = 0;
      let left = one;
      const gaps = [];
      for (const next of [...kept.map((i) => i + 1), word.length + 1]) {
        const gap = { a: marked[previous], word: marked.slice(previous + 1, next), b: marked[next] };
        gap.value = interval(gap.a, gap.word, gap.b);
        gaps.push(gap);
        left = multiply(left, gap.value);
        previous = next;
      }
      return { gaps, left, right: kept.map((i) => word[i]).join(''), kept };
    }

    // Partition the subsequences by the position of their first retained
    // letter. Suffixes with the same starting endpoint reuse their expansion.
    // The inner maps collect left factors for each retained word immediately.
    function tensorTail(a, word) {
      const key = 't:' + a + word;
      const cached = lookup(key);
      if (cached) return cached;
      const tensors = new Map();
      const noCut = interval(a, word, 'x');
      if (noCut.size) tensors.set('', new Map(noCut));
      for (let i = 0; i < word.length; i++) {
        const next = word[i];
        if (i > 0 && a === next) continue;
        const gap = i ? interval(a, word.slice(0, i), next) : one;
        if (!gap.size) continue;
        for (const [tail, left] of tensorTail(next, word.slice(i + 1))) {
          const right = next + tail;
          const contribution = multiply(gap, left);
          const sum = tensors.get(right) || new Map();
          collect(sum, contribution);
          if (sum.size) tensors.set(right, sum);
          else tensors.delete(right);
        }
      }
      let count = tensors.size;
      for (const poly of tensors.values()) count += poly.size;
      return remember(key, tensors, count);
    }

    return { product, productParts, interval, cut, tensorTail };
  }

  function cut(input, positions) {
    const word = boundedWord(input, engineLimits.coproduct);
    if (!positions || typeof positions[Symbol.iterator] !== 'function') {
      throw new TypeError('Choose positions in the word to retain.');
    }
    const kept = [...positions].sort((a, b) => a - b);
    if (kept.some((i, j) => !Number.isInteger(i) || i < 0 || i >= word.length || i === kept[j - 1])) {
      throw new RangeError('Each retained position must occur once and lie in the word.');
    }
    const result = evaluator().cut(word, kept);
    return {
      ...result,
      left: terms(result.left),
      gaps: result.gaps.map((gap) => ({ ...gap, value: terms(gap.value) })),
    };
  }

  function coproduct(input) {
    const word = boundedWord(input, engineLimits.coproduct);
    const tensors = evaluator().tensorTail('y', word);
    const result = [];
    for (const [right, poly] of tensors) {
      for (const [left, c] of poly) result.push({ left, right, coefficient: integer(c) });
    }
    return result;
  }

  function toIndices(input) {
    const word = readWord(input);
    if (!word) return [];
    if (!word.endsWith('y')) return null;
    return word
      .slice(0, -1)
      .split('y')
      .map((run) => run.length);
  }

  function fromIndices(indices) {
    if (!Array.isArray(indices) || Array.from(indices).some((k) => !Number.isSafeInteger(k) || k < 0)) {
      throw new TypeError('Indices must be nonnegative integers.');
    }
    if (indices.reduce((length, k) => length + k + 1, 0) > 1000000) {
      throw new RangeError('The expanded word exceeds one million letters.');
    }
    return indices.map((k) => 'x'.repeat(k) + 'y').join('');
  }

  // Ordinary formal series indexed by positive integers are a subfamily.
  function formalIndices(word) {
    const entries = toIndices(word);
    return entries && entries.every((k) => k > 0) ? entries : null;
  }

  function operators(input) {
    const word = boundedWord(input, engineLimits.product);
    const derivative = new Map();
    const euler = new Map();
    const runs = [...word.matchAll(/x+|y+/g)];
    // All choices inside the same two runs give the same output word.
    for (let i = 0; i < runs.length; i++) {
      const left = runs[i];
      if (left[0][0] !== 'x') continue;
      for (let j = i + 1; j < runs.length; j += 2) {
        const right = runs[j];
        const doubled =
          word.slice(0, left.index) +
          'x' +
          word.slice(left.index, right.index) +
          'y' +
          word.slice(right.index);
        add(derivative, doubled, BigInt(left[0].length * right[0].length));
      }
    }
    const engine = evaluator();
    if (word.endsWith('x')) accumulate(euler, engine.product('x', word.slice(0, -1)));
    if (word.startsWith('y')) accumulate(euler, engine.product('y', word.slice(1)));
    const weight = algebra.weight(word);
    return { W: weight ? [{ word, coefficient: weight }] : [], D: terms(derivative), E: terms(euler) };
  }

  const algebra = Object.freeze({
    operators,
    limits,
    engineLimits,
    fromIndices,
    toIndices,
    formalIndices,
    cut,
    coproduct,
    product(a, b) {
      return terms(evaluator().product(...productInputs(a, b)));
    },
    productSteps(a, b) {
      return evaluator()
        .productParts(...productInputs(a, b))
        .map((part) => ({ ...part, value: terms(part.value) }));
    },
    integral(a, w, b) {
      checkEndpoint(a);
      checkEndpoint(b);
      return terms(evaluator().interval(a, boundedWord(w, engineLimits.integral), b));
    },
    integralSteps(w) {
      return recursion(boundedWord(w, engineLimits.integral));
    },
    reflection(w) {
      return [...readWord(w)]
        .reverse()
        .map((c) => (c === 'x' ? 'y' : 'x'))
        .join('');
    },
    weight(w) {
      const word = readWord(w);
      return word.length - (word.match(/xy/gu) || []).length;
    },
  });
  globalThis.FormalAlgebra = algebra;
  if (typeof module === 'object' && module.exports) module.exports = algebra;
})();
