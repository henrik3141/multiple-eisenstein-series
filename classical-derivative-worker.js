'use strict';
importScripts('classical-derivative.js');
onmessage = ({ data: indices }) => {
  try {
    postMessage({ result: MESClassicalDerivative.evaluate(indices) });
  } catch (error) {
    postMessage({ error: error.code || 'work' });
  }
};
