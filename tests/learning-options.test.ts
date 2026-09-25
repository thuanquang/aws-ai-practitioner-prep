import assert from 'node:assert/strict';
import test from 'node:test';
import { learningOptionOrder } from '../src/lib/certification/learning-options';

test('learning choices preserve answer-key indices while varying positions across questions', () => {
  const correctPositions = new Set<number>();
  for (let i = 0; i < 100; i++) {
    const id = `saa-learning-${i}`;
    const order = learningOptionOrder(id, 3);
    assert.deepEqual([...order].sort(), [0, 1, 2]);
    assert.deepEqual(order, learningOptionOrder(id, 3));
    correctPositions.add(order.indexOf(0));
  }
  assert.equal(correctPositions.size, 3);
});
