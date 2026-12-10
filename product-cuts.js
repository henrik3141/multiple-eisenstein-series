(() => {
  'use strict';

  const algebra = () => window.FormalAlgebra;
  const ui = () => window.DemoUI;
  const tex = () => window.MESTeX;
  const t = (en, ja) => ui().t(en, ja);
  let lastProduct, lastCoproduct;

  function setModes(model, keys) {
    if (model.mode === 'word' || model.mode === 'indices') {
      for (const key of keys) model[key] = model.mode;
      delete model.mode;
    }
    for (const key of keys) model[key] ??= 'indices';
  }

  function outputSelector(mode) {
    const label = t('Result notation', '結果の表記');
    return (
      '<div class="field-top result-notation"><span class="field-label">' +
      label +
      '</span><div class="mode-switch" role="group" aria-label="' +
      label +
      '">' +
      ['word', 'indices']
        .map(
          (key) =>
            '<button type="button" data-result-mode="' +
            key +
            '" aria-pressed="' +
            (key === mode) +
            '">' +
            (key === 'word' ? t('Words', '語') : t('Indices', '添字')) +
            '</button>',
        )
        .join('') +
      '</div></div>'
    );
  }

  function tensorTex({ left, right, coefficient }, mode) {
    const scalar = Math.abs(coefficient);
    return (
      (scalar === 1 ? '' : scalar + '\\,') + tex().word(left, mode) + '\\otimes ' + tex().word(right, mode)
    );
  }
  function termTex(term, mode) {
    return term.left !== undefined
      ? tensorTex(term, mode)
      : tex().polynomial([{ ...term, coefficient: Math.abs(term.coefficient) }], mode);
  }
  function signedTermTex(term, index, mode) {
    const sign = term.coefficient < 0 ? '-' : index ? '+' : '';
    return sign + termTex(term, mode);
  }

  function copyExpansion(panel, lhs, terms, mode) {
    window.MESCopy.set(panel, () => {
      const signedTerms = terms.map((term, i) => signedTermTex(term, i, mode));
      const rows = window.MESCopy.equationRows(lhs, signedTerms);
      return '\\begin{aligned}\n' + rows.join(' \\\\\n') + '\n\\end{aligned}';
    });
  }

  // Typeset terms separately so that the equation can wrap at its signs.
  function expansion(lhs, terms, mode, page, pageSize) {
    const start = page * pageSize;
    let html = lhs ? tex().inline(lhs + '=') + ' ' : '';
    if (start) html += tex().inline('\\cdots') + ' ';
    if (!terms.length) html += tex().inline('0');
    terms.slice(start, start + pageSize).forEach((term, i) => {
      html += tex().inline(signedTermTex(term, start + i, mode)) + ' ';
    });
    if (start + pageSize < terms.length) html += tex().inline('+\\cdots');
    return '<div class="formula">' + html + '</div>';
  }

  function paged(lhs, terms, mode, model, pageSize) {
    const pages = Math.max(1, Math.ceil(terms.length / pageSize));
    model.page = Math.min(Math.max(model.page || 0, 0), pages - 1);
    let html = expansion(lhs, terms, mode, model.page, pageSize);
    if (pages > 1) {
      html +=
        '<div class="toolbar choice-row"><button class="choice" type="button" data-result-page="prev" ' +
        (model.page ? '' : 'disabled') +
        '>' +
        t('Previous terms', '前の項') +
        '</button><span>' +
        (model.page + 1) +
        ' / ' +
        pages +
        '</span><button class="choice" type="button" data-result-page="next" ' +
        (model.page + 1 === pages ? 'disabled' : '') +
        '>' +
        t('Next terms', '次の項') +
        '</button></div>';
    }
    return '<div class="result" aria-live="polite">' + html + '</div>';
  }

  function bindResults(panel, model, redraw) {
    panel.querySelectorAll('[data-result-mode]').forEach(
      (button) =>
        (button.onclick = () => {
          model.outputMode = button.dataset.resultMode;
          redraw();
          panel.querySelector('[data-result-mode="' + model.outputMode + '"]').focus({ preventScroll: true });
        }),
    );
    panel.querySelectorAll('[data-result-page]').forEach(
      (button) =>
        (button.onclick = () => {
          const direction = button.dataset.resultPage;
          model.page += direction === 'next' ? 1 : -1;
          redraw();
          (
            panel.querySelector('[data-result-page="' + direction + '"]:enabled') ||
            panel.querySelector('[data-result-page]:enabled')
          )?.focus({ preventScroll: true });
        }),
    );
  }
  function error(box, message) {
    const p = document.createElement('p');
    p.className = 'small-note';
    p.setAttribute('role', 'alert');
    p.textContent = message;
    box.append(p);
  }
  function product(panel, state) {
    const model = (state.product ||= {});
    model.u ??= 'xy';
    model.v ??= 'xy';
    setModes(model, ['leftMode', 'rightMode', 'outputMode']);
    if (algebra().toIndices(model.u) === null) model.leftMode = 'word';
    if (algebra().toIndices(model.v) === null) model.rightMode = 'word';
    const max = algebra().engineLimits.product;
    const mode = model.outputMode;
    panel.innerHTML =
      '<div class="setup">' +
      ui().wordInput({
        id: 'product-left',
        label: t('Left factor', '左の因子'),
        word: model.u,
        mode: model.leftMode,
        max,
      }) +
      ui().wordInput({
        id: 'product-right',
        label: t('Right factor', '右の因子'),
        word: model.v,
        mode: model.rightMode,
        max,
      }) +
      '</div><div class="calculation">' +
      outputSelector(mode) +
      '<div data-product-result></div></div>';
    const result = panel.querySelector('[data-product-result]');
    if (model.u.length + model.v.length > max) {
      window.MESCopy.set(panel, null);
      error(
        result,
        t(
          'Use at most ' + max + ' letters across both words.',
          '二つの語を合わせて ' + max + ' 文字以内にしてください。',
        ),
      );
    } else {
      try {
        if (!lastProduct || lastProduct.u !== model.u || lastProduct.v !== model.v) {
          lastProduct = { u: model.u, v: model.v, terms: algebra().product(model.u, model.v) };
          model.page = 0;
        }
        const lhs = tex().word(model.u, mode) + '*' + tex().word(model.v, mode);
        result.innerHTML = paged(lhs, lastProduct.terms, mode, model, 8);
        copyExpansion(panel, lhs, lastProduct.terms, mode);
      } catch {
        window.MESCopy.set(panel, null);
        error(result, t('This expansion exceeds the calculation limit.', '展開が計算上限を超えました。'));
      }
    }
    for (const [id, key, notation] of [
      ['product-left', 'u', 'leftMode'],
      ['product-right', 'v', 'rightMode'],
    ]) {
      ui().bindWordInput(
        panel,
        id,
        (w) => {
          model[key] = w;
          model.page = 0;
          product(panel, state);
        },
        (mode) => {
          model[notation] = mode;
          product(panel, state);
        },
      );
    }
    bindResults(panel, model, () => product(panel, state));
  }

  function coproduct(panel, state) {
    panel.classList.add('coproduct-panel');
    const model = (state.coproduct ||= {});
    model.w ??= 'xyxy';
    setModes(model, ['inputMode', 'outputMode']);
    if (algebra().toIndices(model.w) === null) model.inputMode = 'word';
    const mode = model.outputMode;
    panel.innerHTML =
      '<div class="setup">' +
      ui().wordInput({
        id: 'cut-word',
        label: tex().inline('w'),
        word: model.w,
        mode: model.inputMode,
        max: algebra().limits.coproduct,
      }) +
      '</div><div class="calculation">' +
      outputSelector(mode) +
      '<div data-cut-result></div></div>';
    const result = panel.querySelector('[data-cut-result]');
    try {
      if (lastCoproduct?.w !== model.w) {
        lastCoproduct = { w: model.w, terms: algebra().coproduct(model.w) };
        model.page = 0;
      }
      const lhs = '\\Delta\\bigl(' + tex().word(model.w, mode) + '\\bigr)';
      result.innerHTML = paged(lhs, lastCoproduct.terms, mode, model, 32);
      copyExpansion(panel, lhs, lastCoproduct.terms, mode);
    } catch {
      window.MESCopy.set(panel, null);
      error(result, t('This coproduct exceeds the calculation limit.', '余積の展開が計算上限を超えました。'));
    }
    ui().bindWordInput(
      panel,
      'cut-word',
      (w) => {
        model.w = w;
        model.page = 0;
        coproduct(panel, state);
      },
      (inputMode) => {
        model.inputMode = inputMode;
        coproduct(panel, state);
      },
    );
    bindResults(panel, model, () => coproduct(panel, state));
  }
  window.ExplorerViews = { product, coproduct };
})();
