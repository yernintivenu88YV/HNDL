import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeShorOrderFindingDistribution,
  runToyShorExperiment,
} from './quantumSimulator';

test('Shor statevector distribution for N=15, a=7 peaks exclusively at multiples of 4', () => {
  const probs = computeShorOrderFindingDistribution(7, 15, 4);
  assert.equal(probs.length, 16);
  const sum = probs.reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - 1) < 1e-6);

  // Period r=4 -> peaks at 0, 4, 8, 12 with ~0.25 probability each
  for (const peak of [0, 4, 8, 12]) {
    assert.ok(probs[peak] > 0.24 && probs[peak] < 0.26);
  }
  assert.ok(probs[1] < 1e-6);
  assert.ok(probs[3] < 1e-6);
});

test('Toy Shor experiment recovers factors 3 and 5 for N=15 across bases', () => {
  for (const baseA of [2, 7, 8, 11, 13]) {
    const res = runToyShorExperiment({ baseA, shots: 1024, seed: 42 });
    assert.equal(res.targetN, 15);
    assert.deepEqual(res.factors, [3, 5]);
    assert.equal(res.qiskitAvailable, false);
    assert.equal(res.stages.length, 7);
  }
});
