/* Positive lattice points and the finite sum in Stuffle regularized multiple
   Eisenstein series revisited. Coordinates are m*tau+n with |m|<M, |n|<N. */
(() => {
  'use strict';
  function compare(p, q) {
    return Math.sign(p.m - q.m || p.n - q.n);
  }

  function positive(p) {
    return p.m > 0 || (p.m === 0 && p.n > 0);
  }

  function coordinates(p, tau) {
    return { re: p.m * tau.re + p.n, im: p.m * tau.im };
  }

  function checkWindow(M, N) {
    if (![M, N].every((x) => Number.isInteger(x) && x >= 1 && x <= 128)) {
      throw new RangeError('Use integer bounds M and N between 1 and 128.');
    }
  }

  function points(M, N) {
    checkWindow(M, N);
    const result = [];
    for (let m = 1 - M; m < M; m++) {
      for (let n = 1 - N; n < N; n++) result.push({ m, n });
    }
    return result;
  }

  function checkSeries(indices, tau) {
    if (!Number.isFinite(tau.re) || !Number.isFinite(tau.im) || tau.im <= 0) {
      throw new RangeError('The lattice parameter must lie in the upper half-plane.');
    }
    if (
      !Array.isArray(indices) ||
      !indices.length ||
      indices.length > 8 ||
      Array.from(indices).some((k) => !Number.isInteger(k) || k < 2 || k > 32)
    ) {
      throw new RangeError('Use one to eight indices between 2 and 32.');
    }
  }

  function summand(indices, selected, tau) {
    checkSeries(indices, tau);
    if (
      !Array.isArray(selected) ||
      selected.length !== indices.length ||
      Array.from(selected).some((p) => !p || !Number.isSafeInteger(p.m) || !Number.isSafeInteger(p.n))
    ) {
      throw new TypeError('Choose one lattice point for each index.');
    }
    if (selected.some((p, j) => !positive(p) || (j > 0 && compare(selected[j - 1], p) <= 0))) return null;
    let re = 1,
      im = 0;
    for (let j = 0; j < indices.length; j++) {
      const z = coordinates(selected[j], tau);
      const norm = z.re * z.re + z.im * z.im;
      const a = z.re / norm,
        b = -z.im / norm;
      for (let k = 0; k < indices[j]; k++) {
        const newRe = re * a - im * b;
        im = im * a + re * b;
        re = newRe;
      }
    }
    if (!Number.isFinite(re) || !Number.isFinite(im))
      throw new RangeError('This lattice is outside the numerical range.');
    return { re, im };
  }

  function partialSum(indices, tau, M, N) {
    checkWindow(M, N);
    checkSeries(indices, tau);
    const depth = indices.length;
    const real = new Float64Array(depth + 1);
    const imaginary = new Float64Array(depth + 1);
    real[depth] = 1;
    const highest = Math.max(...indices);
    const powerRe = new Float64Array(highest + 1);
    const powerIm = new Float64Array(highest + 1);
    powerRe[0] = 1;
    let count = 0;
    for (let m = 0; m < M; m++) {
      for (let n = m === 0 ? 1 : 1 - N; n < N; n++) {
        count++;
        const re = m * tau.re + n;
        const im = m * tau.im;
        const norm = re * re + im * im;
        const a = re / norm;
        const b = -im / norm;
        for (let k = 1; k <= highest; k++) {
          powerRe[k] = a * powerRe[k - 1] - b * powerIm[k - 1];
          powerIm[k] = a * powerIm[k - 1] + b * powerRe[k - 1];
        }
        // The new point is greater than all previous points. Prepend it to
        // the old sums for the tails (k_{j+1},...,k_r), once per tail.
        for (let j = 0; j < depth; j++) {
          const k = indices[j];
          real[j] += powerRe[k] * real[j + 1] - powerIm[k] * imaginary[j + 1];
          imaginary[j] += powerRe[k] * imaginary[j + 1] + powerIm[k] * real[j + 1];
        }
      }
    }
    if (!Number.isFinite(real[0]) || !Number.isFinite(imaginary[0])) {
      throw new RangeError('This lattice is outside the numerical range.');
    }
    return { re: real[0], im: imaginary[0], points: count };
  }

  const lattice = Object.freeze({ compare, positive, coordinates, points, summand, partialSum });
  globalThis.MESLattice = lattice;
  if (typeof module === 'object' && module.exports) module.exports = lattice;
})();
