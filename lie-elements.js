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
      {
        id: 'xi5',
        weight: 5,
        label: 'ξ₅',
        tex: '\\xi_5',
        polynomial:
          'x⁵y − 4 x⁴yx + 6 x³yx² − 4 x²yx³ + xyx⁴ + xy⁵ − 4 yxy⁴ + 6 y²xy³ − 4 y³xy² + y⁴xy' +
          ' + 2 x⁴yxy − 11/2 x³yx²y − 1/2 x³yxyx + 9/2 x²yx³y + 2 x²yx²yx − 1/2 x²yxyx²' +
          ' − 3 xyx⁴y + 9/2 xyx³yx − 11/2 xyx²yx² + 2 xyxyx³ + 2 xyxy⁴ − 11/2 xy²xy³' +
          ' + 9/2 xy³xy² − 3 xy⁴xy − 1/2 yxyxy³ + 2 yxy²xy² + 9/2 yxy³xy − 1/2 y²xyxy²' +
          ' − 11/2 y²xy²xy + 2 y³xyxy + 2 x³yxyxy − 11/2 x²yx²yxy + 9/2 x²yxyx²y − 3 x²yxyxyx' +
          ' − 1/2 xyx³yxy + 2 xyx²yx²y + 9/2 xyx²yxyx − 1/2 xyxyx³y − 11/2 xyxyx²yx + 2 xyxyxyx²' +
          ' + 2 xyxyxy³ − 11/2 xyxy²xy² − 1/2 xyxy³xy + 9/2 xy²xyxy² + 2 xy²xy²xy − 1/2 xy³xyxy' +
          ' − 3 yxyxyxy² + 9/2 yxyxy²xy − 11/2 yxy²xyxy + 2 y²xyxyxy + x²yxyxyxy − 4 xyx²yxyxy' +
          ' + 6 xyxyx²yxy − 4 xyxyxyx²y + xyxyxyxyx + xyxyxyxy² − 4 xyxyxy²xy + 6 xyxy²xyxy' +
          ' − 4 xy²xyxyxy + yxyxyxyxy + 1/5 xyxyxyxyxy',
      },
      {
        id: 'xi7',
        weight: 7,
        label: 'ξ₇',
        tex: '\\xi_7',
        polynomial:
          'x⁷y − 6 x⁶yx + 15 x⁵yx² − 20 x⁴yx³ + 15 x³yx⁴ − 6 x²yx⁵ + xyx⁶ + xy⁷ − 6 yxy⁶' +
          ' + 15 y²xy⁵ − 20 y³xy⁴ + 15 y⁴xy³ − 6 y⁵xy² + y⁶xy + 3 x⁶yxy − 11 x⁵yx²y − 4 x⁵yxyx' +
          ' + 17 x⁴yx³y + 10 x⁴yx²yx + 3 x⁴yxyx² − 18 x³yx⁴y + 3 x³yx³yx − 18 x³yx²yx²' +
          ' + 3 x³yxyx³ + 10 x²yx⁵y − 4 x²yx⁴yx + 3 x²yx³yx² + 10 x²yx²yx³ − 4 x²yxyx⁴ − 4 xyx⁶y' +
          ' + 10 xyx⁵yx − 18 xyx⁴yx² + 17 xyx³yx³ − 11 xyx²yx⁴ + 3 xyxyx⁵ + 3 xyxy⁶ − 11 xy²xy⁵' +
          ' + 17 xy³xy⁴ − 18 xy⁴xy³ + 10 xy⁵xy² − 4 xy⁶xy − 4 yxyxy⁵ + 10 yxy²xy⁴ + 3 yxy³xy³' +
          ' − 4 yxy⁴xy² + 10 yxy⁵xy + 3 y²xyxy⁴ − 18 y²xy²xy³ + 3 y²xy³xy² − 18 y²xy⁴xy' +
          ' + 3 y³xyxy³ + 10 y³xy²xy² + 17 y³xy³xy − 4 y⁴xyxy² − 11 y⁴xy²xy + 3 y⁵xyxy' +
          ' + 5 x⁵yxyxy − 221/16 x⁴yx²yxy + 5/8 x⁴yxyx²y − 109/16 x⁴yxyxyx + 61/8 x³yx³yxy' +
          ' + 157/16 x³yx²yx²y + 131/8 x³yx²yxyx − 1/4 x³yxyx³y − 179/16 x³yxyx²yx' +
          ' + 61/8 x³yxyxyx² − 109/16 x²yx⁴yxy + 75/8 x²yx³yx²y − 67/16 x²yx³yxyx' +
          ' − 291/16 x²yx²yx³y − 2 x²yx²yx²yx − 179/16 x²yx²yxyx² + 61/8 x²yxyx⁴y' +
          ' − 67/16 x²yxyx³yx + 131/8 x²yxyx²yx² − 109/16 x²yxyxyx³ − 2 xyx⁵yxy' +
          ' + 115/16 xyx⁴yx²y + 61/8 xyx⁴yxyx − 51/8 xyx³yx³y − 291/16 xyx³yx²yx − 1/4 xyx³yxyx²' +
          ' + 115/16 xyx²yx⁴y + 75/8 xyx²yx³yx + 157/16 xyx²yx²yx² + 5/8 xyx²yxyx³ − 2 xyxyx⁵y' +
          ' − 109/16 xyxyx⁴yx + 61/8 xyxyx³yx² − 221/16 xyxyx²yx³ + 5 xyxyxyx⁴ + 5 xyxyxy⁵' +
          ' − 221/16 xyxy²xy⁴ + 61/8 xyxy³xy³ − 109/16 xyxy⁴xy² − 2 xyxy⁵xy + 5/8 xy²xyxy⁴' +
          ' + 157/16 xy²xy²xy³ + 75/8 xy²xy³xy² + 115/16 xy²xy⁴xy − 1/4 xy³xyxy³' +
          ' − 291/16 xy³xy²xy² − 51/8 xy³xy³xy + 61/8 xy⁴xyxy² + 115/16 xy⁴xy²xy − 2 xy⁵xyxy' +
          ' − 109/16 yxyxyxy⁴ + 131/8 yxyxy²xy³ − 67/16 yxyxy³xy² + 61/8 yxyxy⁴xy' +
          ' − 179/16 yxy²xyxy³ − 2 yxy²xy²xy² − 291/16 yxy²xy³xy − 67/16 yxy³xyxy²' +
          ' + 75/8 yxy³xy²xy − 109/16 yxy⁴xyxy + 61/8 y²xyxyxy³ − 179/16 y²xyxy²xy²' +
          ' − 1/4 y²xyxy³xy + 131/8 y²xy²xyxy² + 157/16 y²xy²xy²xy + 61/8 y²xy³xyxy' +
          ' − 109/16 y³xyxyxy² + 5/8 y³xyxy²xy − 221/16 y³xy²xyxy + 5 y⁴xyxyxy + 5 x⁴yxyxyxy' +
          ' − 221/16 x³yx²yxyxy + 61/8 x³yxyx²yxy − 109/16 x³yxyxyx²y − 2 x³yxyxyxyx' +
          ' + 5/8 x²yx³yxyxy + 157/16 x²yx²yx²yxy + 75/8 x²yx²yxyx²y + 115/16 x²yx²yxyxyx' +
          ' − 1/4 x²yxyx³yxy − 291/16 x²yxyx²yx²y − 51/8 x²yxyx²yxyx + 61/8 x²yxyxyx³y' +
          ' + 115/16 x²yxyxyx²yx − 2 x²yxyxyxyx² − 109/16 xyx⁴yxyxy + 131/8 xyx³yx²yxy' +
          ' − 67/16 xyx³yxyx²y + 61/8 xyx³yxyxyx − 179/16 xyx²yx³yxy − 2 xyx²yx²yx²y' +
          ' − 291/16 xyx²yx²yxyx − 67/16 xyx²yxyx³y + 75/8 xyx²yxyx²yx − 109/16 xyx²yxyxyx²' +
          ' + 61/8 xyxyx⁴yxy − 179/16 xyxyx³yx²y − 1/4 xyxyx³yxyx + 131/8 xyxyx²yx³y' +
          ' + 157/16 xyxyx²yx²yx + 61/8 xyxyx²yxyx² − 109/16 xyxyxyx⁴y + 5/8 xyxyxyx³yx' +
          ' − 221/16 xyxyxyx²yx² + 5 xyxyxyxyx³ + 5 xyxyxyxy⁴ − 221/16 xyxyxy²xy³' +
          ' + 5/8 xyxyxy³xy² − 109/16 xyxyxy⁴xy + 61/8 xyxy²xyxy³ + 157/16 xyxy²xy²xy²' +
          ' + 131/8 xyxy²xy³xy − 1/4 xyxy³xyxy² − 179/16 xyxy³xy²xy + 61/8 xyxy⁴xyxy' +
          ' − 109/16 xy²xyxyxy³ + 75/8 xy²xyxy²xy² − 67/16 xy²xyxy³xy − 291/16 xy²xy²xyxy²' +
          ' − 2 xy²xy²xy²xy − 179/16 xy²xy³xyxy + 61/8 xy³xyxyxy² − 67/16 xy³xyxy²xy' +
          ' + 131/8 xy³xy²xyxy − 109/16 xy⁴xyxyxy − 2 yxyxyxyxy³ + 115/16 yxyxyxy²xy²' +
          ' + 61/8 yxyxyxy³xy − 51/8 yxyxy²xyxy² − 291/16 yxyxy²xy²xy − 1/4 yxyxy³xyxy' +
          ' + 115/16 yxy²xyxyxy² + 75/8 yxy²xyxy²xy + 157/16 yxy²xy²xyxy + 5/8 yxy³xyxyxy' +
          ' − 2 y²xyxyxyxy² − 109/16 y²xyxyxy²xy + 61/8 y²xyxy²xyxy − 221/16 y²xy²xyxyxy' +
          ' + 5 y³xyxyxyxy + 3 x³yxyxyxyxy − 11 x²yx²yxyxyxy + 17 x²yxyx²yxyxy − 18 x²yxyxyx²yxy' +
          ' + 10 x²yxyxyxyx²y − 4 x²yxyxyxyxyx − 4 xyx³yxyxyxy + 10 xyx²yx²yxyxy' +
          ' + 3 xyx²yxyx²yxy − 4 xyx²yxyxyx²y + 10 xyx²yxyxyxyx + 3 xyxyx³yxyxy' +
          ' − 18 xyxyx²yx²yxy + 3 xyxyx²yxyx²y − 18 xyxyx²yxyxyx + 3 xyxyxyx³yxy' +
          ' + 10 xyxyxyx²yx²y + 17 xyxyxyx²yxyx − 4 xyxyxyxyx³y − 11 xyxyxyxyx²yx' +
          ' + 3 xyxyxyxyxyx² + 3 xyxyxyxyxy³ − 11 xyxyxyxy²xy² − 4 xyxyxyxy³xy + 17 xyxyxy²xyxy²' +
          ' + 10 xyxyxy²xy²xy + 3 xyxyxy³xyxy − 18 xyxy²xyxyxy² + 3 xyxy²xyxy²xy' +
          ' − 18 xyxy²xy²xyxy + 3 xyxy³xyxyxy + 10 xy²xyxyxyxy² − 4 xy²xyxyxy²xy' +
          ' + 3 xy²xyxy²xyxy + 10 xy²xy²xyxyxy − 4 xy³xyxyxyxy − 4 yxyxyxyxyxy²' +
          ' + 10 yxyxyxyxy²xy − 18 yxyxyxy²xyxy + 17 yxyxy²xyxyxy − 11 yxy²xyxyxyxy' +
          ' + 3 y²xyxyxyxyxy + x²yxyxyxyxyxy − 6 xyx²yxyxyxyxy + 15 xyxyx²yxyxyxy' +
          ' − 20 xyxyxyx²yxyxy + 15 xyxyxyxyx²yxy − 6 xyxyxyxyxyx²y + xyxyxyxyxyxyx' +
          ' + xyxyxyxyxyxy² − 6 xyxyxyxyxy²xy + 15 xyxyxyxy²xyxy − 20 xyxyxy²xyxyxy' +
          ' + 15 xyxy²xyxyxyxy − 6 xy²xyxyxyxyxy + yxyxyxyxyxyxy + 1/7 xyxyxyxyxyxyxy',
      },
    ].map(Object.freeze),
  );
  globalThis.MESLieElements = elements;
  if (typeof module === 'object' && module.exports) module.exports = elements;
})();
