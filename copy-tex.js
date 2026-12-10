// Share the source of the current calculation, including terms on other pages.
(() => {
  'use strict';
  const sources = new WeakMap();
  const timers = new WeakMap();
  const t = (en, ja) => window.DemoUI.t(en, ja);
  const label = () => t('Copy LaTeX', 'LaTeX をコピー');

  function button(panelId) {
    const attr = panelId ? 'data-copy-panel="' + panelId + '" disabled' : 'data-copy-static';
    return (
      '<button type="button" class="copy-tex" ' +
      attr +
      '>' +
      '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M10.5 4V3A1.5 1.5 0 0 0 9 1.5H3A1.5 1.5 0 0 0 1.5 3v6A1.5 1.5 0 0 0 3 10.5h1"/></svg>' +
      '<span aria-live="polite">' +
      label() +
      '</span></button>'
    );
  }

  function set(panel, source) {
    const control = panel.closest('.inline-example')?.querySelector('[data-copy-panel]');
    if (!control) return;
    sources.set(control, source);
    control.disabled = !source || !!panel.querySelector('[aria-invalid="true"]');
    clearTimeout(timers.get(control));
    control.lastElementChild.textContent = label();
  }

  function worked(tex) {
    return '<div class="worked-formula">' + MESTeX.display(tex) + button() + '</div>';
  }

  function workedBlock(html, tex) {
    const attr = tex
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    return (
      '<div class="worked-formula worked-block" data-worked-tex="' + attr + '">' + html + button() + '</div>'
    );
  }

  // Some browsers permit the selection-based copy command on local files.
  function copySelection(value) {
    const field = document.createElement('textarea');
    field.className = 'clipboard-field';
    field.readOnly = true;
    field.value = value;
    const focus = document.activeElement;
    document.body.append(field);
    try {
      field.select();
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      field.remove();
      focus?.focus({ preventScroll: true });
    }
  }

  function selectSource(value) {
    const dialog = document.createElement('dialog');
    dialog.className = 'latex-dialog';
    dialog.setAttribute('aria-labelledby', 'copy-dialog-title');
    dialog.innerHTML =
      '<h2 id="copy-dialog-title">LaTeX</h2><label>' +
      t(
        'Copy the selected LaTeX with your browser’s copy command.',
        '選択された LaTeX コードをブラウザのコピー操作でコピーしてください。',
      ) +
      '<textarea readonly spellcheck="false"></textarea></label><button type="button">' +
      t('Close', '閉じる') +
      '</button>';
    const field = dialog.querySelector('textarea');
    field.value = value;
    dialog.querySelector('button').onclick = () => dialog.close();
    dialog.addEventListener('close', () => dialog.remove(), { once: true });
    document.body.append(dialog);
    dialog.showModal();
    field.focus();
    field.select();
  }

  document.addEventListener('click', async (event) => {
    const control = event.target.closest('.copy-tex');
    if (!control || control.disabled) return;
    const worked = control.closest('.worked-formula');
    const source = worked
      ? (worked.dataset.workedTex ??
        worked.querySelector('annotation[encoding="application/x-tex"]').textContent)
      : sources.get(control);
    const body = typeof source === 'function' ? source() : source;
    if (!body) return;
    const value = MESTeX.exportDisplay(body);
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      if (!copySelection(value)) {
        if (control.isConnected) selectSource(value);
        return;
      }
    }
    if (!control.isConnected || (control.hasAttribute('data-copy-panel') && source !== sources.get(control)))
      return;
    control.lastElementChild.textContent = t('Copied', 'コピーしました');
    clearTimeout(timers.get(control));
    timers.set(
      control,
      setTimeout(() => {
        control.lastElementChild.textContent = label();
      }, 1800),
    );
  });

  // Each term already carries its sign, including terms starting a new row.
  function equationRows(lhs, signedTerms, lineWidth = 52) {
    const width = (tex) => tex.replace(/\\[a-zA-Z]+|\\./g, 'x').replace(/[{}^_\s]/g, '').length;
    const available = Math.max(14, lineWidth - width(lhs));
    const rows = [];
    let row = [];
    let length = 0;
    for (const term of signedTerms) {
      const size = width(term) + 1;
      if (row.length && length + size > available) {
        rows.push(row.join(' '));
        row = [];
        length = 0;
      }
      row.push(term);
      length += size;
    }
    rows.push(row.join(' ') || '0');
    return rows.map((rhs, i) => (i ? '&\\quad {}' : lhs + ' &= ') + rhs);
  }

  window.MESCopy = Object.freeze({ set, button, worked, workedBlock, equationRows });
})();
