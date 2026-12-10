(() => {
  'use strict';
  let observer,
    worker,
    serial = 0;
  const perPage = 6;
  function coefficientParts(coefficient) {
    const parts = [];
    let depth = 0,
      start = 0;
    for (let i = 0; i < coefficient.length; i++) {
      const ch = coefficient[i];
      if (ch === '(' || ch === '{') depth++;
      else if (ch === ')' || ch === '}') depth--;
      else if (i > 0 && depth === 0 && (ch === '+' || ch === '-')) {
        parts.push(coefficient.slice(start, i));
        start = i;
      }
    }
    parts.push(coefficient.slice(start));
    return parts;
  }
  function power(n) {
    return n === 1 ? 'q' : 'q^{' + n + '}';
  }
  function seriesTerms(coefficients) {
    const terms = [];
    coefficients.forEach((coefficient, degree) => {
      if (coefficient === '0') return;
      const parts = coefficientParts(coefficient);
      if (degree > 0 && parts.length > 1) {
        terms.push({
          degree,
          parts,
          sign: '+',
          body: '\\bigl(' + coefficient + '\\bigr)\\,' + power(degree),
        });
        return;
      }
      const negative = coefficient.startsWith('-');
      const magnitude = negative ? coefficient.slice(1) : coefficient;
      const body = degree === 0 ? magnitude : (magnitude === '1' ? '' : magnitude + '\\,') + power(degree);
      terms.push({ degree, sign: negative ? '-' : '+', body });
    });
    return terms;
  }
  function alignedSeries(lhs, terms, order, start = 0, end = terms.length, narrow = false) {
    const rows = [];
    if (start) rows.push('\\cdots');
    for (const term of terms.slice(start, end)) {
      const sign = rows.length ? '{}' + term.sign : term.sign === '-' ? '-' : '';
      if (narrow && term.parts) {
        const lines = term.parts.map((part, i) => (i ? '&{}' : '&') + part);
        rows.push(
          sign +
            '\\left(\\begin{aligned}' +
            lines.join('\\\\') +
            '\\end{aligned}\\right)\\,' +
            power(term.degree),
        );
      } else rows.push(sign + term.body);
    }
    const remainder = 'O(' + power(end < terms.length ? terms[end].degree : order) + ')';
    if (narrow && rows.length > 1) rows.push('{}+' + remainder);
    else if (rows.length) rows[rows.length - 1] += ' + ' + remainder;
    else rows.push(remainder);
    const lead = narrow ? '&' + lhs + ' = ' : lhs + ' &= ';
    return '\\begin{aligned}\n' + lead + rows.join(' \\\\\n &\\quad ') + '\n\\end{aligned}';
  }
  function stop() {
    serial++;
    observer?.disconnect();
    observer = null;
    if (worker) {
      worker.terminate();
      worker = null;
    }
  }
  function render(panel, state, chapter) {
    const { t } = window.DemoUI,
      T = window.MESTeX;
    const combinatorial = chapter === 'combinatorial',
      classical = chapter === 'classical';
    const m = (state[chapter + 'Fourier'] ||= {
      raw: combinatorial ? '1, 1' : '3, 2',
      degree: 3,
      symbolic: false,
      page: 0,
    });
    const errorMessages = {
      ...MESFourier.messages,
      indices: [
        'Enter nonnegative integers separated by commas, or () for the empty index.',
        '非負整数をコンマで区切って入力してください。空の添字は () です。',
      ],
      classical: [
        'Classical multiple Eisenstein series require every index to be at least 2.',
        '古典的な多重アイゼンシュタイン級数では各添字を 2 以上にしてください。',
      ],
    };
    panel.classList.add('fourier-panel');
    panel.innerHTML =
      '<form class="series-form"><label>' +
      t('Indices', '添字') +
      '<input data-series-index aria-describedby="series-error" spellcheck="false" autocomplete="off"></label><label>' +
      t('Through degree', '最高次数') +
      '<input type="number" data-series-degree min="0" max="' +
      MESFourier.limits.degree +
      '" step="1" required></label>' +
      (combinatorial
        ? '<label>' +
          t('Values of β', 'β の値') +
          '<select data-series-mode><option value="known">' +
          t('Evaluate known values', '既知の値を代入') +
          '</option><option value="symbolic">' +
          t('Keep all β symbolic', 'すべて記号のまま') +
          '</option></select></label>'
        : '') +
      '<button type="submit" class="compute-button">' +
      t('Expand', '展開') +
      '</button></form><div id="series-error" role="status"></div><div class="series-output" aria-live="polite"></div>';
    const form = panel.querySelector('form'),
      input = form.querySelector('[data-series-index]'),
      degree = form.querySelector('[data-series-degree]'),
      mode = form.querySelector('select'),
      out = panel.querySelector('.series-output'),
      error = panel.querySelector('[role=status]');
    input.value = m.raw;
    degree.value = m.degree;
    if (mode) mode.value = m.symbolic ? 'symbolic' : 'known';
    function parse() {
      const raw = m.raw.trim();
      if (raw === '()') return [];
      const body = raw.startsWith('(') && raw.endsWith(')') ? raw.slice(1, -1).trim() : raw;
      if (!/^\d+(?:\s*[,、]\s*\d+)*$/.test(body)) throw 'indices';
      const indices = body.split(/[,、]/).map(Number);
      if (!indices.every(Number.isSafeInteger)) throw 'indices';
      if (classical && indices.some((k) => k < 2)) throw 'classical';
      return indices;
    }
    let showPage;
    function show() {
      if (!m.coefficients) return;
      const idx = m.indices;
      if (!idx.length) {
        out.innerHTML = T.display('1');
        window.MESCopy.set(panel, '1');
        return;
      }
      const w = FormalAlgebra.fromIndices(idx);
      const lhs =
        classical || (!combinatorial && idx.every((k) => k >= 2))
          ? '\\mathbb{G}_{' + idx.join(',') + '}(' + (classical ? '\\tau' : 'z') + ')'
          : (combinatorial ? 'G' : '\\mathbb{G}') +
            '(' +
            w.replace(/x+|y+/g, (r) => (r.length === 1 ? r : r[0] + '^{' + r.length + '}')) +
            ')';
      const terms = seriesTerms(m.coefficients);
      const order = m.coefficients.length;
      const full = alignedSeries(lhs, terms, order);
      const pages = Math.ceil(terms.length / perPage);
      const hasLongCoefficient = terms.some((term) => term.parts);
      let narrow = hasLongCoefficient && panel.clientWidth < 500;
      showPage = () => {
        const start = perPage * m.page;
        const visible =
          pages > 1 || narrow ? alignedSeries(lhs, terms, order, start, start + perPage, narrow) : full;
        out.innerHTML =
          T.display(visible) +
          (pages > 1
            ? '<div class="series-pages"><button type="button" data-series-move="-1" ' +
              (start ? '' : 'disabled') +
              '>' +
              t('Previous terms', '前の項') +
              '</button><span>' +
              (m.page + 1) +
              ' / ' +
              pages +
              '</span><button type="button" data-series-move="1" ' +
              (m.page + 1 < pages ? '' : 'disabled') +
              '>' +
              t('Next terms', '次の項') +
              '</button></div>'
            : '');
      };
      showPage();
      if (window.ResizeObserver) {
        observer?.disconnect();
        observer = new ResizeObserver(() => {
          const next = hasLongCoefficient && panel.clientWidth < 500;
          if (next !== narrow && panel.isConnected) {
            narrow = next;
            showPage();
          }
        });
        observer.observe(panel);
      }
      window.MESCopy.set(panel, full);
    }
    function feedback(code) {
      error.textContent = t(...(errorMessages[code] || errorMessages.work));
      if (code === 'indices' || code === 'classical') input.setAttribute('aria-invalid', 'true');
    }
    function calculate() {
      stop();
      const request = serial;
      m.coefficients = null;
      window.MESCopy.set(panel, null);
      m.dirty = false;
      m.page = 0;
      m.raw = input.value;
      m.degree = degree.value;
      m.symbolic = mode?.value === 'symbolic';
      out.replaceChildren();
      error.textContent = '';
      input.removeAttribute('aria-invalid');
      let indices;
      try {
        indices = parse();
      } catch (code) {
        feedback(code);
        return;
      }
      if (indices.reduce((n, k) => n + k + 1, 0) > MESFourier.limits.letters) {
        feedback('letters');
        return;
      }
      if (
        m.degree === '' ||
        !Number.isInteger(+m.degree) ||
        +m.degree < 0 ||
        +m.degree > MESFourier.limits.degree
      ) {
        feedback('degree');
        return;
      }
      const params = {
        indices,
        degree: +m.degree,
        kind: combinatorial ? (m.symbolic ? 'symbolic' : 'combinatorial') : 'bi-series',
      };
      const receive = (data) => {
        if (request !== serial || !panel.isConnected) return;
        if (worker) {
          worker.terminate();
          worker = null;
        }
        error.textContent = '';
        if (data.error) {
          feedback(data.error);
          return;
        }
        m.indices = indices;
        m.coefficients = data.coefficients;
        show();
      };
      function local() {
        try {
          receive({ coefficients: MESFourier.expand(indices, +m.degree, params.kind).map(MESScalar.tex) });
        } catch (e) {
          receive({ error: e.code || 'work' });
        }
      }
      error.textContent = t('Calculating…', '計算中…');
      if (window.Worker && location.protocol !== 'file:') {
        try {
          worker = new Worker('fourier-worker.js');
          worker.onmessage = (e) => receive(e.data);
          worker.onerror = () => {
            if (request === serial) {
              worker.terminate();
              worker = null;
              local();
            }
          };
          worker.postMessage(params);
          return;
        } catch {}
      }
      local();
    }
    function edited() {
      stop();
      m.raw = input.value;
      m.degree = degree.value;
      m.dirty = true;
      m.coefficients = null;
      window.MESCopy.set(panel, null);
      input.removeAttribute('aria-invalid');
      error.textContent = '';
      out.replaceChildren();
    }
    input.oninput = degree.oninput = edited;
    if (mode) mode.onchange = calculate;
    form.onsubmit = (e) => {
      e.preventDefault();
      calculate();
    };
    out.onclick = (e) => {
      const button = e.target.closest('[data-series-move]');
      if (!button) return;
      m.page += Number(button.dataset.seriesMove);
      showPage();
      out
        .querySelector('[data-series-move="' + button.dataset.seriesMove + '"]:enabled')
        ?.focus({ preventScroll: true });
    };
    if (m.coefficients) show();
    else if (!m.dirty) calculate();
    else window.MESCopy.set(panel, null);
  }
  window.renderFourier = render;
  window.stopFourier = stop;
})();
