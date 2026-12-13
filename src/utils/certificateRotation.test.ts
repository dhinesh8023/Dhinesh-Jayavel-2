import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CERTIFICATE_AUTO_RESUME_MS,
  PROJECT_AUTO_RETURN_MS,
  computeAutoResumeCountdown,
  computeProjectAutoReturnCountdown,
} from './certificateRotation';

test('certificate 360 rotation stays off before 5s manual stop timeout and resumes cleanly at >= 5s', () => {
  const stoppedAt = 100_000;

  const at0 = computeAutoResumeCountdown(
    { autoSpin: false, isModalOpen: false, stoppedAtMs: stoppedAt },
    stoppedAt,
  );
  assert.equal(at0.shouldResume, false);
  assert.equal(at0.remainingSeconds, 5);

  const at3 = computeAutoResumeCountdown(
    { autoSpin: false, isModalOpen: false, stoppedAtMs: stoppedAt },
    stoppedAt + 2_200,
  );
  assert.equal(at3.shouldResume, false);
  assert.equal(at3.remainingSeconds, 3);

  const at5 = computeAutoResumeCountdown(
    { autoSpin: false, isModalOpen: false, stoppedAtMs: stoppedAt },
    stoppedAt + CERTIFICATE_AUTO_RESUME_MS,
  );
  assert.equal(at5.shouldResume, true);
  assert.equal(at5.remainingSeconds, 0);
});

test('certificate 360 rotation does not auto-resume while inspection modal is open', () => {
  const result = computeAutoResumeCountdown(
    { autoSpin: false, isModalOpen: true, stoppedAtMs: 1_000 },
    50_000,
  );
  assert.equal(result.shouldResume, false);
});

test('project detail auto-return counts down from 5s and triggers return back to normal project section at >= 5s', () => {
  const openedAt = 200_000;

  const at0 = computeProjectAutoReturnCountdown(
    { selectedProjectIndex: 2, openedAtMs: openedAt },
    openedAt,
  );
  assert.equal(at0.shouldReturn, false);
  assert.equal(at0.remainingSeconds, 5);

  const at2 = computeProjectAutoReturnCountdown(
    { selectedProjectIndex: 2, openedAtMs: openedAt },
    openedAt + 3_100,
  );
  assert.equal(at2.shouldReturn, false);
  assert.equal(at2.remainingSeconds, 2);

  const at5 = computeProjectAutoReturnCountdown(
    { selectedProjectIndex: 2, openedAtMs: openedAt },
    openedAt + PROJECT_AUTO_RETURN_MS,
  );
  assert.equal(at5.shouldReturn, true);
  assert.equal(at5.remainingSeconds, 0);

  const closed = computeProjectAutoReturnCountdown(
    { selectedProjectIndex: null, openedAtMs: openedAt },
    openedAt + 10_000,
  );
  assert.equal(closed.shouldReturn, false);
  assert.equal(closed.remainingSeconds, 0);
});

