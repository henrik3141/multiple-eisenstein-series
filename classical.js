(() => {
  'use strict';

  window.classicalLatticeFigure = function classicalLatticeFigure() {
    const { t } = window.DemoUI;
    const lattice = window.MESLattice;
    const tau = { re: 0.375, im: 0.875 };
    const project = (m, n) => {
      const z = lattice.coordinates({ m, n }, tau);
      return [258 + 48 * z.re, 151 - 48 * z.im];
    };
    const line = (m, n, k, l) => {
      const [x1, y1] = project(m, n);
      const [x2, y2] = project(k, l);
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    };
    const label = (m, n, dx, dy, content, style = '') => {
      const [x, y] = project(m, n);
      return `<text x="${x + dx}" y="${y + dy}" class="${style}">${content}</text>`;
    };

    const lines = [];
    for (let m = -2; m <= 3; m++) lines.push(line(m, -4, m, 4));
    for (let n = -4; n <= 4; n++) lines.push(line(-2, n, 3, n));

    const points = [];
    for (const p of lattice.points(4, 5)) {
      if (p.m < -2) continue;
      const [x, y] = project(p.m, p.n);
      const positive = lattice.positive(p);
      points.push(
        `<circle cx="${x}" cy="${y}" r="${positive ? 3.5 : 3}" class="${positive ? 'positive' : 'other'}"/>`,
      );
    }

    function highlight(m, n, which, index) {
      const [x, y] = project(m, n);
      const name = 'λ<tspan dy="4" font-size="13" font-style="normal">' + index + '</tspan>';
      return (
        `<g class="${which}"><circle class="point-ring" cx="${x}" cy="${y}" r="8.5"/>` +
        `<circle class="point-core" cx="${x}" cy="${y}" r="4.7"/>` +
        label(m, n, 10, -10, name, 'lambda-label') +
        '</g>'
      );
    }

    const title = t('Positive lattice points', '正の格子点');
    const description = t(
      'Filled points are positive. The origin and the basis points 1 and τ are labeled. The marked points are λ₁ = 2τ − 1 and λ₂ = 2, with λ₁ ≻ λ₂ ≻ 0.',
      '塗りつぶした点が正の格子点である。原点と基底の点 1、τ を示す。印を付けた二点は λ₁ = 2τ − 1 と λ₂ = 2 で、λ₁ ≻ λ₂ ≻ 0 を満たす。',
    );
    return (
      '<figure id="classical-lattice" class="classical-lattice-figure">' +
      '<svg viewBox="0 0 540 260" role="img" aria-labelledby="classical-lattice-title classical-lattice-desc">' +
      '<title id="classical-lattice-title">' +
      title +
      '</title><desc id="classical-lattice-desc">' +
      description +
      '</desc>' +
      '<g class="grid-lines">' +
      lines.join('') +
      '</g>' +
      '<g class="basis-lines">' +
      line(0, -4.3, 0, 4.3) +
      line(0, 0, 1, 0) +
      '</g>' +
      points.join('') +
      label(0, 0, -13, 19, '0', 'basis-label') +
      label(0, 1, 4, 19, '1', 'basis-label') +
      label(1, 0, 8, -8, 'τ', 'basis-label tau-label') +
      highlight(2, -1, 'lambda-one', 1) +
      highlight(0, 2, 'lambda-two', 2) +
      '</svg><figcaption><span class="positive-key">' +
      title +
      '</span>' +
      window.MESTeX.inline(
        String.raw`\textcolor{#236f58}{\lambda_1}\succ\textcolor{#a65f33}{\lambda_2}\succ0`,
      ) +
      '</figcaption></figure>'
    );
  };
})();
