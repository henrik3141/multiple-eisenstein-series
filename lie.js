/* Formal multiple Eisenstein series revisited, definition of the bracket.
   The arithmetic uses the word integral from algebra.js. */
(() => {
  'use strict';

  const algebra = () => globalThis.FormalAlgebra;
  const limits = Object.freeze({ weight: 7, inputTerms: 256, inputChars: 8000, insertions: 1200000 });
  const reverseTables = new Map();
  const errors = {
    syntax: [
      'Enter a sum of words in x and y, for example 2x²y − 1/3 xy.',
      '例 2x²y − 1/3 xy のように、x と y の語の和を入力してください。',
    ],
    denominator: ['The denominator must be positive.', '分母には正の整数を入力してください。'],
    weight: ['Use input words of weight at most 7.', '入力する各語の重さは 7 以下にしてください。'],
    size: [
      'Use at most 256 terms and 8,000 characters per polynomial.',
      '多項式一つにつき 256 項、8000 文字以内で入力してください。',
    ],
    work: [
      'This pair exceeds the expansion limit. Use fewer terms or a lower weight.',
      'この組は展開の上限を超えます。項数または重さを減らしてください。',
    ],
  };
  function fail(code) {
    const error = new RangeError(errors[code][0]);
    error.code = code;
    throw error;
  }
  function gcd(a, b) {
    a = a < 0n ? -a : a;
    while (b) [a, b] = [b, a % b];
    return a;
  }
  function add(map, word, value) {
    const sum = (map.get(word) || 0n) + value;
    if (sum) map.set(word, sum);
    else map.delete(word);
  }

  // Input coefficients share a denominator during insertion. The products in
  // d_f(h) and d_h(f) then have exactly the same denominator.
  function parse(source) {
    if (typeof source !== 'string') fail('syntax');
    if (source.length > limits.inputChars) fail('size');
    const superDigits = '⁰¹²³⁴⁵⁶⁷⁸⁹';
    const text = source
      .trim()
      .replace(/−/g, '-')
      .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (s) => '^' + [...s].map((c) => superDigits.indexOf(c)).join(''));
    if (!text) fail('syntax');
    const pieces = text.match(/[+-]?[^+-]+/g);
    if (!pieces || pieces.join('') !== text) fail('syntax');
    if (pieces.length > limits.inputTerms) fail('size');
    const terms = [];
    let common = 1n;
    for (let piece of pieces) {
      let sign = 1n;
      if (/^[+-]/.test(piece)) {
        sign = piece[0] === '-' ? -1n : 1n;
        piece = piece.slice(1);
      }
      piece = piece.trim();
      if (!piece) fail('syntax');
      const scalar = /^(\d+)(?:\s*\/\s*(\d+))?/.exec(piece);
      let n = sign,
        d = 1n;
      if (scalar) {
        n *= BigInt(scalar[1]);
        d = BigInt(scalar[2] || '1');
        if (!d) fail('denominator');
        piece = piece.slice(scalar[0].length).trim();
        if (piece.startsWith('*')) {
          piece = piece.slice(1).trim();
          if (!piece) fail('syntax');
        }
      }
      let word = '';
      const factor = /\s*([xy]|\([xy]+\))(?:\s*\^(?:\{(\d+)\}|(\d+)))?/y;
      for (let pos = 0; pos < piece.length; ) {
        factor.lastIndex = pos;
        const match = factor.exec(piece);
        if (!match) fail('syntax');
        const letters = match[1].replace(/[()]/g, '');
        const exponent = Number(match[2] ?? match[3] ?? 1);
        if (word.length + letters.length * exponent > 2 * limits.weight) fail('weight');
        word += letters.repeat(exponent);
        pos = factor.lastIndex;
      }
      if (algebra().weight(word) > limits.weight) fail('weight');
      if (n) {
        const divisor = gcd(n, d);
        n /= divisor;
        d /= divisor;
        common = (common / gcd(common, d)) * d;
        terms.push({ word, n, d });
      }
    }
    const map = new Map();
    for (const { word, n, d } of terms) add(map, word, n * (common / d));
    return { map, common };
  }

  // deg I(x;v;y) = |v| − #(yx in v). Appending x after y preserves
  // this degree; appending any other letter increases it by one.
  function reverseTable(weight) {
    if (reverseTables.has(weight)) return reverseTables.get(weight);
    const table = new Map();
    function record(v) {
      for (const { word, coefficient } of algebra().integral('x', v, 'y')) {
        if (!table.has(word)) table.set(word, []);
        table.get(word).push([v, BigInt(coefficient)]);
      }
    }
    function visit(v, k) {
      if (k === weight) {
        record(v);
        if (v.endsWith('y')) record(v + 'x');
        return;
      }
      visit(v + 'x', k + (v.endsWith('y') ? 0 : 1));
      visit(v + 'y', k + 1);
    }
    visit('', 0);
    reverseTables.set(weight, table);
    return table;
  }
  function transpose(map) {
    const result = new Map();
    for (const [u, c] of map) {
      const column = reverseTable(algebra().weight(u)).get(u) || [];
      for (const [v, a] of column) add(result, v, c * a);
    }
    return result;
  }
  function insert(f, h, budget) {
    const result = new Map();
    let tilde;
    for (const [w, c] of h) {
      const extended = 'y' + w + 'x';
      for (let i = 0; i <= w.length; i++) {
        if (extended[i] === extended[i + 1]) continue;
        const inserted = extended[i] === 'y' ? f : (tilde ??= transpose(f));
        budget.remaining -= inserted.size;
        if (budget.remaining < 0) fail('work');
        const prefix = w.slice(0, i),
          suffix = w.slice(i);
        for (const [v, a] of inserted) add(result, prefix + v + suffix, c * a);
      }
    }
    return result;
  }
  function reducedTerm(word, coefficient, denominator) {
    const divisor = gcd(coefficient, denominator);
    return { word, n: coefficient / divisor, d: denominator / divisor };
  }
  function normalized(map, denominator) {
    return [...map]
      .sort(([u], [v]) => u.length - v.length || (u < v ? -1 : u > v ? 1 : 0))
      .map(([word, c]) => reducedTerm(word, c, denominator));
  }
  function evaluate(fText, hText) {
    const f = parse(fText),
      h = fText === hText ? f : parse(hText);
    const budget = { remaining: limits.insertions };
    const denominator = f.common * h.common;
    const forward = insert(f.map, h.map, budget);
    if (f === h) {
      const terms = normalized(forward, denominator);
      return { forward: terms, reverse: terms.map((term) => ({ ...term })), bracket: [] };
    }
    const reverse = insert(h.map, f.map, budget);
    const bracket = new Map(forward);
    for (const [w, c] of reverse) add(bracket, w, -c);
    return {
      forward: normalized(forward, denominator),
      reverse: normalized(reverse, denominator),
      bracket: normalized(bracket, denominator),
    };
  }

  const elements =
    typeof module === 'object' && module.exports ? require('./lie-elements.js') : window.MESLieElements;
  const byId = new Map(elements.map((element) => [element.id, element]));
  const presetIds = [
    { label: 'xy, R(xy)', f: 'xi1', h: 'rxy' },
    { label: 'x + y, xy', f: 'central', h: 'xi1' },
    { label: 'xy, ξ₃', f: 'xi1', h: 'xi3' },
  ];
  const presets = Object.freeze(
    presetIds.map(({ label, f, h }) => ({
      label,
      f: byId.get(f).polynomial,
      h: byId.get(h).polynomial,
    })),
  );
  const api = Object.freeze({
    limits,
    presets,
    evaluate,
    polynomialTexTerms(source) {
      const { map, common } = parse(source);
      return [...map].map(([word, c], i) => termTex(reducedTerm(word, c, common), i === 0));
    },
    tilde(source) {
      const f = parse(source);
      return normalized(transpose(f.map), f.common);
    },
  });
  globalThis.MESLie = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof window === 'undefined') return;

  function termTex({ word, n, d }, first) {
    const sign = n < 0n ? '-' : first ? '' : '+';
    const magnitude = n < 0n ? -n : n;
    const coefficient =
      d !== 1n
        ? '\\frac{' + magnitude + '}{' + d + '}'
        : magnitude === 1n && word
          ? ''
          : magnitude.toString();
    const letters = word.replace(/(x+|y+)/g, (run) =>
      run.length === 1 ? run : run[0] + '^{' + run.length + '}',
    );
    return sign + coefficient + letters;
  }
  const pageSize = 6;
  function render(panel, state) {
    const t = window.DemoUI.t;
    const m = (state.lieBracket ||= {
      f: presets[0].f,
      h: presets[0].h,
      choice: { f: 'xi1', h: 'rxy' },
      page: 0,
      steps: false,
    });
    m.choice ||= {};
    m.drafts ||= {};
    const tex = window.MESTeX;
    const keys = ['f', 'h'];
    const operand = (key) =>
      '<div class="lie-operand"><div class="lie-choice-row"><label for="lie-' +
      key +
      '-element">' +
      tex.inline(key) +
      '</label><select id="lie-' +
      key +
      '-element" data-lie-element="' +
      key +
      '" aria-label="' +
      t('Element ' + key, '元 ' + key) +
      '"></select></div>' +
      '<textarea id="lie-' +
      key +
      '" class="lie-input" rows="2" spellcheck="false" autocapitalize="off" aria-label="' +
      t('Word polynomial for ' + key, key + ' の語多項式') +
      '"></textarea></div>';
    panel.innerHTML =
      '<form class="lie-form">' +
      keys.map(operand).join('') +
      '<button type="submit" class="button">' +
      t('Calculate', '計算') +
      '</button></form><div class="lie-output" aria-live="polite"></div>';
    const out = panel.querySelector('.lie-output');
    for (const key of keys) {
      const input = panel.querySelector('#lie-' + key);
      const select = panel.querySelector('[data-lie-element="' + key + '"]');
      if (!m.choice[key]) {
        const oldPreset = presetIds[m.example];
        m.choice[key] =
          oldPreset?.[key] || elements.find((element) => element.polynomial === m[key])?.id || 'custom';
      }
      if (m.choice[key] === 'custom') m.drafts[key] = m[key];
      else m[key] = byId.get(m.choice[key]).polynomial;
      for (const weight of [...new Set(elements.map((element) => element.weight))].sort((a, b) => a - b)) {
        const group = document.createElement('optgroup');
        group.label = t('Weight ' + weight, '重さ ' + weight);
        for (const element of elements.filter((entry) => entry.weight === weight)) {
          const label = Array.isArray(element.label) ? t(...element.label) : element.label;
          group.append(new Option(label, element.id));
        }
        select.append(group);
      }
      select.append(new Option(t('Custom polynomial', '多項式を入力'), 'custom'));
      input.value = m[key];
      select.value = m.choice[key];
      input.oninput = () => {
        m[key] = m.drafts[key] = input.value;
        m.choice[key] = select.value = 'custom';
        m.dirty = true;
        m.result = null;
        m.error = '';
        show();
      };
      select.onchange = () => {
        m.choice[key] = select.value;
        if (select.value === 'custom') {
          m[key] = m.drafts[key] ?? input.value;
          m.drafts[key] = m[key];
        } else {
          m[key] = byId.get(select.value).polynomial;
        }
        input.value = m[key];
        calculate();
        if (select.value === 'custom') input.focus();
      };
    }
    function expression(lhs, terms, page = 0) {
      if (!terms.length) return tex.display(lhs + '=0');
      const start = page * pageSize;
      return (
        '<div class="lie-equation">' +
        tex.inline(lhs + '=') +
        (start ? tex.inline('\\cdots') : '') +
        terms
          .slice(start, start + pageSize)
          .map((term, i) => tex.inline(termTex(term, start + i === 0)))
          .join(' ') +
        (start + pageSize < terms.length ? tex.inline('+\\cdots') : '') +
        '</div>'
      );
    }
    function portion(lhs, terms, field) {
      const page = m[field] || 0,
        count = Math.ceil(terms.length / pageSize);
      let html = expression(lhs, terms, page);
      if (count > 1) {
        html +=
          '<div class="lie-paging"><button type="button" data-page="' +
          field +
          '" data-move="-1" ' +
          (page ? '' : 'disabled') +
          '>' +
          t('Previous terms', '前の項') +
          '</button><span>' +
          (page + 1) +
          ' / ' +
          count +
          '</span><button type="button" data-page="' +
          field +
          '" data-move="1" ' +
          (page + 1 < count ? '' : 'disabled') +
          '>' +
          t('Next terms', '次の項') +
          '</button></div>';
      }
      return html;
    }
    function show() {
      if (m.error) {
        window.MESCopy.set(panel, null);
        out.textContent = t(...(errors[m.error] || errors.work));
        return;
      }
      if (!m.result) {
        window.MESCopy.set(panel, null);
        out.replaceChildren();
        return;
      }
      const result = m.result;
      out.innerHTML =
        portion('\\{f,h\\}', result.bracket, 'page') +
        '<details' +
        (m.steps ? ' open' : '') +
        '><summary>' +
        tex.inline('d_f(h),\\;d_h(f)') +
        '</summary><div class="lie-steps"></div></details>';
      const detail = out.querySelector('details');
      window.MESCopy.set(panel, () => {
        const rows = [];
        function append(lhs, terms) {
          const signedTerms = terms.map((term, i) => termTex(term, i === 0));
          for (const row of window.MESCopy.equationRows(lhs, signedTerms)) rows.push(row);
        }
        for (const [name, source] of [
          ['f', m.f],
          ['h', m.h],
        ]) {
          const { map, common } = parse(source);
          append(name, normalized(map, common));
        }
        append('\\{f,h\\}', result.bracket);
        if (detail.open) {
          append('d_f(h)', result.forward);
          append('d_h(f)', result.reverse);
        }
        return '\\begin{aligned}\n' + rows.join(' \\\\\n') + '\n\\end{aligned}';
      });
      function showSteps() {
        const steps = detail.querySelector('.lie-steps');
        steps.innerHTML = detail.open
          ? portion('d_f(h)', result.forward, 'forwardPage') +
            portion('d_h(f)', result.reverse, 'reversePage')
          : '';
      }
      showSteps();
      detail.ontoggle = () => {
        m.steps = detail.open;
        showSteps();
      };
    }
    function calculate() {
      m.page = m.forwardPage = m.reversePage = 0;
      m.error = '';
      try {
        m.result = evaluate(m.f, m.h);
      } catch (e) {
        m.result = null;
        m.error = e.code || 'work';
      }
      m.dirty = false;
      show();
    }
    panel.querySelector('form').onsubmit = (e) => {
      e.preventDefault();
      calculate();
    };
    out.onclick = (e) => {
      const button = e.target.closest('button[data-page]');
      if (!button || !out.contains(button)) return;
      const field = button.dataset.page;
      m[field] = (m[field] || 0) + Number(button.dataset.move);
      show();
      out
        .querySelector('button[data-page="' + field + '"][data-move="' + button.dataset.move + '"]:enabled')
        ?.focus({ preventScroll: true });
    };
    if (m.result || m.error || m.dirty) show();
    else calculate();
  }
  window.renderLieBracket = render;
})();
