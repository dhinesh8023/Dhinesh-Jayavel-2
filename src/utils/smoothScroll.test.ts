import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCorridorProgressFromStops,
  normalizeWheelDeltaPx,
  shouldYieldWheelToInnerScroller,
  stepInertiaScroll,
} from './smoothScroll';

test('normalizeWheelDeltaPx handles pixel, line, and page modes cleanly', () => {
  assert.equal(normalizeWheelDeltaPx(100, 0), 100);
  assert.equal(normalizeWheelDeltaPx(3, 1), 60);
  assert.equal(normalizeWheelDeltaPx(-900, 0), -220);
  assert.equal(normalizeWheelDeltaPx(1, 2, 800), 220);
});

test('stepInertiaScroll converges monotonically and settles at target', () => {
  let y = 0;
  const target = 600;
  let settled = false;
  for (let i = 0; i < 80; i++) {
    const res = stepInertiaScroll(y, target, 1 / 60, 10.5);
    assert.ok(res.nextY >= y, 'scroll position should advance smoothly toward target');
    assert.ok(res.nextY <= target, 'scroll position must not overshoot');
    y = res.nextY;
    settled = res.settled;
    if (settled) break;
  }
  assert.equal(settled, true);
  assert.equal(y, target);
});

test('computeCorridorProgressFromStops maps scrollY accurately across cached section offsets', () => {
  const stops = [0, 900, 1800, 2700, 3600, 4500, 5400, 6300];
  assert.equal(computeCorridorProgressFromStops(0, stops), 0);
  assert.equal(computeCorridorProgressFromStops(6300, stops), 1);
  assert.ok(Math.abs(computeCorridorProgressFromStops(900, stops) - 1 / 7) < 1e-6);
  assert.ok(Math.abs(computeCorridorProgressFromStops(1350, stops) - 1.5 / 7) < 1e-6);
});

test('shouldYieldWheelToInnerScroller yields only when an inner overflow container can scroll', () => {
  assert.equal(
    shouldYieldWheelToInnerScroller(40, [
      { scrollTop: 0, scrollHeight: 800, clientHeight: 400, overflowY: 'auto' },
    ]),
    true,
  );
  assert.equal(
    shouldYieldWheelToInnerScroller(40, [
      { scrollTop: 400, scrollHeight: 800, clientHeight: 400, overflowY: 'auto' },
    ]),
    false,
  );
  assert.equal(
    shouldYieldWheelToInnerScroller(-40, [
      { scrollTop: 0, scrollHeight: 800, clientHeight: 400, overflowY: 'auto' },
    ]),
    false,
  );
});
