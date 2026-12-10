(() => {
  'use strict';

  const R = String.raw;

  function deltaPolynomial(terms, mode) {
    if (!terms.length) return '0';
    return terms
      .map(({ word, coefficient }, i) => {
        const magnitude = Math.abs(coefficient),
          fourths = magnitude * 4;
        let scalar = magnitude === 1 && word ? '' : String(magnitude);
        if (!Number.isInteger(magnitude)) {
          const denominator = fourths % 2 ? 4 : 2;
          scalar = '\\tfrac{' + magnitude * denominator + '}{' + denominator + '}';
        }
        const sign = coefficient < 0 ? '-' : i ? '+' : '';
        return sign + scalar + (word ? (scalar ? '\\,' : '') + window.MESTeX.word(word, mode) : '');
      })
      .join('');
  }

  function render(panel, state, chapter) {
    const A = window.FormalAlgebra,
      T = window.MESTeX;
    const { t, wordInput, bindWordInput } = window.DemoUI;
    const defaults = { quotient: 'xxy', zeta: 'xxyy', operators: 'xyxy', comparison: 'xxyyy' };
    const m = (state[chapter] ||= { w: defaults[chapter], mode: 'indices' });
    const w = m.w;
    const rows = [];
    const copyRows = [];
    let note = '';
    if (chapter === 'quotient') {
      rows.push(R`\tau(w)&=` + T.word(A.reflection(w), m.mode));
    } else if (chapter === 'operators') {
      const values = A.operators(w);
      for (const op of ['W', 'D', 'E']) rows.push(op + '(w)&=' + T.polynomial(values[op], m.mode));
      rows.push(R`\delta(w)&=` + deltaPolynomial(window.MESDelta(w), m.mode));
    } else if (chapter === 'comparison') {
      const blocks = A.toIndices(w);
      if (blocks && blocks.length) {
        rows.push('w&=' + T.word(w) + '=' + blocks.map((k) => 'b_{' + k + '}').join(''));
      } else if (!w) {
        rows.push('w&=1');
      } else {
        rows.push('w&=' + T.word(w) + R`\notin\h^1`);
      }
    } else {
      const inH0 = !w || (w.startsWith('x') && w.endsWith('y'));
      if (!inH0) rows.push('w&=' + T.word(w) + R`\notin\h^0`);
      else if (!w) rows.push('w&=1');
      else if (/xx[xy]*yy/.test(w)) rows.push('w&=' + T.word(w) + R`\equiv0\pmod{\mathfrak N}`);
      else {
        rows.push('w&=' + T.word(w));
        note =
          '<p class="small-note">' +
          T.prose(
            t(R`This word has no $x^2$ to the left of $y^2$.`, R`この語では $y^2$ の左に $x^2$ は現れない。`),
          ) +
          '</p>';
        copyRows.push(R`&\nexists\,u,v,z\in\{x,y\}^{*}:\quad w=u x^{2}v y^{2}z`);
      }
    }

    const aligned = (lines) => '\\begin{aligned}\n' + lines.join(' \\\\\n') + '\n\\end{aligned}';
    const result = T.display(rows.length === 1 ? rows[0].replace('&', '') : aligned(rows)) + note;
    if (chapter === 'quotient' || chapter === 'operators') {
      const indices = m.mode === 'indices' && w ? '=' + T.word(w, m.mode) : '';
      rows.unshift('w&=' + T.word(w) + indices);
    }
    const id = chapter + '-word';
    panel.innerHTML =
      '<div class="setup">' +
      wordInput({
        id,
        label: T.inline('w'),
        word: w,
        mode: m.mode,
        max: chapter === 'operators' ? A.engineLimits.product : 128,
      }) +
      '</div><div class="calculation" aria-live="polite">' +
      result +
      '</div>';
    bindWordInput(
      panel,
      id,
      (next) => {
        m.w = next;
        render(panel, state, chapter);
      },
      (mode) => {
        m.mode = mode;
        render(panel, state, chapter);
      },
    );
    window.MESCopy.set(panel, aligned(rows.concat(copyRows)));
  }

  window.renderWordExample = render;
})();
