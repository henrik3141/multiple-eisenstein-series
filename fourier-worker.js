'use strict';
importScripts('algebra.js', 'mes-scalar.js', 'mes-mzv.js', 'beta.js', 'classical-fourier.js', 'fourier.js');
onmessage = ({ data: { indices, degree, kind } }) => {
  try {
    postMessage({ coefficients: MESFourier.expand(indices, degree, kind).map(MESScalar.tex) });
  } catch (e) {
    postMessage({ error: e.code || 'work' });
  }
};
