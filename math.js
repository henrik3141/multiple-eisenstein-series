// Manuscript notation from FormalMESRevisited.tex. All fonts are served locally.
(() => {
  'use strict';
  const R = String.raw;
  const macros = {
    '\\shuffle': R`\mathbin{⧢}`,
    '\\QQ': R`\mathbb{Q}`,
    '\\ZZ': R`\mathbb{Z}`,
    '\\h': R`\mathfrak{H}`,
    '\\QB': R`\QQ\langle\mathcal B\rangle`,
    '\\fmes': R`\mathcal G^{\!f}`,
    '\\fmeshat': R`\overline{\mathcal G}^{\!f}`,
    '\\gf': R`G^{\!f}`,
    '\\fames': R`\mathcal E^{\!f}`,
    '\\GG': R`\mathbb G`,
    '\\ai': R`\genfrac{[}{]}{0pt}{}{#1}{#2}`,
    '\\bi': R`\genfrac{(}{)}{0pt}{}{#1}{#2}`,
    '\\sltwo': R`\mathfrak{sl}_2`,
    '\\id': R`\operatorname{id}`,
    '\\faktor': R`\raisebox{.16em}{$#1$}\!\big/\!\raisebox{-.16em}{$#2$}`,
  };
  const cache = new Map();
  function render(tex, displayMode) {
    const key = (displayMode ? 'd' : 'i') + tex;
    if (cache.has(key)) return cache.get(key);
    const markup = katex.renderToString(tex, {
      displayMode,
      macros,
      output: 'htmlAndMathml',
      throwOnError: true,
      strict: 'ignore',
      trust: false,
    });
    if (cache.size >= 2048) cache.delete(cache.keys().next().value);
    const html = displayMode ? '<div class="display-math">' + markup + '</div>' : markup;
    cache.set(key, html);
    return html;
  }
  const inline = (tex) => render(tex, false);
  const display = (tex) => render(tex, true);
  // Trusted chapter prose may contain links. Each inline formula is rendered
  // before the result is parsed as HTML, including formulas containing < and >.
  const prose = (html) => html.replace(/\$([^$]+)\$/g, (_, tex) => inline(tex));
  function word(w, mode = 'word') {
    if (!w) return '1';
    const indices = mode === 'indices' ? FormalAlgebra.toIndices(w) : null;
    return indices ? '(' + indices.join(',') + ')' : w;
  }
  function polynomial(terms, mode = 'word') {
    if (!terms.length) return '0';
    return terms
      .map(({ word: w, coefficient: c }, i) => {
        const magnitude = Math.abs(c);
        const scalar = !w || magnitude !== 1 ? String(magnitude) : '';
        return (c < 0 ? '-' : i ? '+' : '') + scalar + (w ? (scalar ? R`\,` : '') + word(w, mode) : '');
      })
      .join('');
  }
  function exportDisplay(body) {
    // Use standard LaTeX commands so a copied example works outside the site.
    const expanded = body.trim().replace(/\\[a-zA-Z]+/g, (cmd) => {
      if (cmd === R`\QB`) return R`\mathbb{Q}\langle\mathcal B\rangle`;
      if (cmd === R`\shuffle`) return R`\mathbin{\sqcup\mkern-7mu\sqcup}`;
      if (cmd === R`\ai` || cmd === R`\bi`) return macros[cmd].replace('{#1}{#2}', '');
      return macros[cmd] && !macros[cmd].includes('#') ? macros[cmd] : cmd;
    });
    const open = R`\begin{aligned}`,
      close = R`\end{aligned}`;
    if (expanded.startsWith(open) && expanded.endsWith(close)) {
      return (
        R`\begin{align*}` + '\n' + expanded.slice(open.length, -close.length).trim() + '\n' + R`\end{align*}`
      );
    }
    return '\\[\n' + expanded + '\n\\]';
  }
  window.MESTeX = Object.freeze({ inline, display, prose, word, polynomial, exportDisplay });
})();
