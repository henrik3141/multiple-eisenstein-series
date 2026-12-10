// Section 9 of Formal multiple Eisenstein series revisited, in manuscript order.
(() => {
  'use strict';
  const elements = Object.freeze(
    [
      { id: 'central', weight: 1, label: 'x + y', polynomial: 'x+y' },
      { id: 'xi1', weight: 1, label: 'ξ₁ = xy', polynomial: 'xy' },
      {
        id: 'rxy',
        weight: 3,
        label: 'R(xy)',
        tex: 'R(xy)',
        polynomial: 'x²y² − x²yxy + xyx²y − xyxy² + xy²xy − xy²x − yx²y + yxyx',
      },
      {
        id: 'xi3',
        weight: 3,
        label: 'ξ₃',
        tex: '\\xi_3',
        polynomial:
          'x³y + xy³ − 2x²yx − 2yxy² + xyx² + y²xy + x²yxy + xyxy² − 2xyx²y − 2xy²xy + xyxyx + yxyxy + 1/3 (xy)^3',
      },
      {
        // Computed from d_{xy}(R(xy)) - d_{R(xy)}(xy).
        id: 'bracket4',
        weight: 4,
        label: '{xy, R(xy)}',
        tex: '\\{xy,R(xy)\\}',
        polynomial:
          '−2x²yxy² + x²y²xy + xyx²y² + xyxy²x + xy²x²y − 2xy²xyx + yx²yxy − 2yxyx²y + yxyxyx + x²yxyxy − 2xyx²yxy + xyxyx²y + xyxyxy² − 2xyxy²xy + xy²xyxy',
      },
    ].map(Object.freeze),
  );
  globalThis.MESLieElements = elements;
  if (typeof module === 'object' && module.exports) module.exports = elements;
})();
