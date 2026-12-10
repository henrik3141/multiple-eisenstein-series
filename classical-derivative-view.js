(() => {
  'use strict';
  const R = String.raw;
  const pageSize = 12;
  let worker;
  let generation = 0;

  function stop() {
    generation++;
    worker?.terminate();
    worker = null;
  }

  function parseIndices(raw) {
    const text = raw.normalize('NFKC').trim();
    if (/^\(\s*\)$/.test(text)) return [];
    const body = text.startsWith('(') && text.endsWith(')') ? text.slice(1, -1).trim() : text;
    if (!/^\d+(?:\s*[,、]\s*\d+)*$/.test(body)) return null;
    const indices = body.split(/[,、]/).map(Number);
    return indices.every((k) => Number.isSafeInteger(k) && k >= 2) ? indices : null;
  }

  function zWord(indices) {
    const blocks = [];
    for (let i = 0; i < indices.length; ) {
      let end = i + 1;
      while (end < indices.length && indices[end] === indices[i]) end++;
      const count = end - i;
      blocks.push('z_{' + indices[i] + '}' + (count > 1 ? '^{' + count + '}' : ''));
      i = end;
    }
    return blocks.join('') || '1';
  }

  function series(indices) {
    return indices.length ? R`\mathbb{G}_{` + indices.join(',') + '}' : '1';
  }

  function termTex(term, showPlus, format) {
    const negative = term.coefficient < 0n;
    const magnitude = negative ? -term.coefficient : term.coefficient;
    const sign = negative ? '-' : showPlus ? '+' : '';
    const object = term.indices.length ? format(term.indices) : '';
    const coefficient = magnitude === 1n && object ? '' : String(magnitude);
    return sign + coefficient + object;
  }

  function aligned(rows) {
    return '\\begin{aligned}\n' + rows.join(' \\\\\n') + '\n\\end{aligned}';
  }

  function render(panel, state) {
    stop();
    const { t } = window.DemoUI;
    const tex = window.MESTeX;
    const copy = window.MESCopy;
    const m = (state.classicalDerivative ||= { raw: '2, 2', pages: {}, dirty: false });
    panel.classList.add('fourier-panel', 'classical-derivative-panel');
    panel.innerHTML =
      '<form class="series-form"><label>' +
      t('Indices', '添字') +
      '<input type="text" data-derivative-index spellcheck="false" autocomplete="off" aria-describedby="classical-derivative-status"></label>' +
      '<button type="submit" class="compute-button">' +
      t('Differentiate', '微分する') +
      '</button></form>' +
      '<div class="field-errors" role="status" id="classical-derivative-status"></div>' +
      '<div class="series-output" aria-live="polite"></div>';
    const input = panel.querySelector('input');
    const status = panel.querySelector('[role=status]');
    const output = panel.querySelector('.series-output');
    input.value = m.raw;

    function clearResult() {
      m.result = null;
      m.error = null;
      input.removeAttribute('aria-invalid');
      status.textContent = '';
      output.replaceChildren();
      copy.set(panel, null);
    }
    function showError() {
      if (m.error === 'index') {
        input.setAttribute('aria-invalid', 'true');
        status.textContent = t(
          'Enter integers of at least 2 separated by commas, or () for the empty index.',
          '2 以上の整数をコンマで区切って入力してください。空の添字は () です。',
        );
      } else {
        status.textContent = t(
          'This index exceeds the calculation limit. Try a smaller weight or depth.',
          'この添字は計算可能な範囲を超えています。重さや深さを小さくしてください。',
        );
      }
      copy.set(panel, null);
    }

    function show() {
      if (!m.result) return;
      const { terms, beforeDrop } = m.result;
      const derivative = R`2\pi i\,\frac{d}{d\tau}\,` + series(m.indices);
      const word = zWord(m.indices);
      const difference = word + R`\shuffle z_2-` + word + R`\ast z_2`;
      const expressions = {
        derivative: { lhs: derivative, list: terms, format: series },
        before: { lhs: 'v', list: beforeDrop, format: zWord },
        after: { lhs: R`\mathcal D(v)`, list: terms, format: zWord },
      };

      function rows(key, paginated) {
        const { lhs, list, format } = expressions[key];
        const start = paginated ? (m.pages[key] || 0) * pageSize : 0;
        const end = paginated ? Math.min(start + pageSize, list.length) : list.length;
        const signed = start ? [R`\cdots`] : [];
        for (let j = start; j < end; j++) signed.push(termTex(list[j], j > 0, format));
        if (end < list.length) signed.push(R`+\cdots`);
        const lineWidth = paginated
          ? Math.min(52, Math.max(22, Math.floor((panel.clientWidth - 30) / 10)))
          : 52;
        if (key === 'before' && start === 0) {
          return ['v &= ' + difference, ...copy.equationRows('', signed, lineWidth)];
        }
        return copy.equationRows(lhs, signed, lineWidth);
      }

      function equation(key) {
        const list = expressions[key].list;
        let html = tex.display(aligned(rows(key, true)));
        if (list.length <= pageSize) return html;
        const page = m.pages[key] || 0;
        const count = Math.ceil(list.length / pageSize);
        html +=
          '<div class="series-pages"><button type="button" data-derivative-page="' +
          key +
          '" data-move="-1"' +
          (page === 0 ? ' disabled' : '') +
          '>' +
          t('Previous terms', '前の項') +
          '</button><span>' +
          (page + 1) +
          ' / ' +
          count +
          '</span><button type="button" data-derivative-page="' +
          key +
          '" data-move="1"' +
          (page + 1 === count ? ' disabled' : '') +
          '>' +
          t('Next terms', '次の項') +
          '</button></div>';
        return html;
      }

      output.innerHTML = equation('derivative');
      if (m.indices.length) {
        const open = m.showDrop ?? (beforeDrop.length <= pageSize && terms.length <= pageSize);
        output.insertAdjacentHTML(
          'beforeend',
          '<details' +
            (open ? ' open' : '') +
            '><summary>' +
            t('Drop1 calculation', 'Drop1 の計算') +
            '</summary><div class="derivative-steps"></div></details>',
        );
        const detail = output.querySelector('details');
        const steps = detail.querySelector('.derivative-steps');
        function updateSteps() {
          steps.innerHTML = detail.open ? equation('before') + equation('after') : '';
        }
        updateSteps();
        detail.ontoggle = () => {
          m.showDrop = detail.open;
          updateSteps();
        };
      }
      copy.set(panel, () => {
        const exported = rows('derivative', false);
        if (m.indices.length) {
          for (const row of rows('before', false)) exported.push(row);
          for (const row of rows('after', false)) exported.push(row);
        }
        return aligned(exported);
      });
    }

    function calculate() {
      stop();
      const request = generation;
      clearResult();
      m.raw = input.value;
      m.pages = {};
      m.showDrop = null;
      m.dirty = false;
      m.indices = parseIndices(m.raw);
      if (!m.indices) {
        m.error = 'index';
        showError();
        return;
      }
      status.textContent = t('Calculating…', '計算中…');
      const receive = (data) => {
        if (request !== generation || !panel.isConnected) return;
        worker?.terminate();
        worker = null;
        status.textContent = '';
        if (data.error) {
          m.error = data.error;
          showError();
        } else {
          m.result = data.result;
          show();
        }
      };
      function local() {
        try {
          receive({ result: window.MESClassicalDerivative.evaluate(m.indices) });
        } catch (error) {
          receive({ error: error.code || 'work' });
        }
      }
      if (window.Worker && location.protocol !== 'file:') {
        try {
          worker = new Worker('classical-derivative-worker.js');
          worker.onmessage = (event) => receive(event.data);
          worker.onerror = () => {
            if (request === generation) {
              worker.terminate();
              worker = null;
              local();
            }
          };
          worker.postMessage(m.indices);
          return;
        } catch {
          worker?.terminate();
          worker = null;
        }
      }
      local();
    }
    panel.querySelector('form').onsubmit = (event) => {
      event.preventDefault();
      calculate();
    };
    input.oninput = () => {
      stop();
      m.raw = input.value;
      m.dirty = true;
      clearResult();
    };
    output.onclick = (event) => {
      const button = event.target.closest('[data-derivative-page]');
      if (!button || button.disabled) return;
      const key = button.dataset.derivativePage;
      m.pages[key] = (m.pages[key] || 0) + Number(button.dataset.move);
      show();
      output
        .querySelector(
          '[data-derivative-page="' + key + '"][data-move="' + button.dataset.move + '"]:enabled',
        )
        ?.focus({ preventScroll: true });
    };
    if (m.result) show();
    else if (m.error) showError();
    else if (m.dirty) copy.set(panel, null);
    else calculate();
  }

  window.renderClassicalDerivative = render;
  window.stopClassicalDerivative = stop;
})();
