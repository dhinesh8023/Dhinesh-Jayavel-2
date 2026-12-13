import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  claimOwnerPasscode,
  getInboxAuthStatus,
  issueInboxBearerToken,
  unlockWithPasscode,
  verifyInboxBearerToken,
} from './inboxAuth';

test('owner inbox passcode claim locks after first claim and verifies unlock cleanly', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'inbox-auth-test-'));
  const authFile = path.join(tmpDir, 'inbox-auth.json');

  try {
    assert.deepEqual(getInboxAuthStatus(authFile), { claimed: false, envConfigured: false });

    const shortAttempt = claimOwnerPasscode(authFile, '123');
    assert.equal(shortAttempt.ok, false);

    const firstClaim = claimOwnerPasscode(authFile, 'secret123');
    assert.equal(firstClaim.ok, true);
    if (firstClaim.ok) {
      assert.equal(verifyInboxBearerToken(`Bearer ${firstClaim.token}`), true);
    }

    const secondClaim = claimOwnerPasscode(authFile, 'other456');
    assert.equal(secondClaim.ok, false);
    if (secondClaim.ok === false) {
      assert.equal(secondClaim.status, 409);
    }

    const wrongUnlock = unlockWithPasscode(authFile, 'wrongpass');
    assert.equal(wrongUnlock.ok, false);

    const rightUnlock = unlockWithPasscode(authFile, 'secret123');
    assert.equal(rightUnlock.ok, true);
    if (rightUnlock.ok) {
      assert.equal(verifyInboxBearerToken(`Bearer ${rightUnlock.token}`), true);
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('verifyInboxBearerToken rejects tampered and expired tokens', () => {
  const now = 1_765_000_000_000;
  const token = issueInboxBearerToken(now);
  assert.equal(verifyInboxBearerToken(`Bearer ${token}`, now + 1000), true);
  assert.equal(verifyInboxBearerToken(`Bearer ${token}tamper`, now + 1000), false);
  assert.equal(verifyInboxBearerToken(`Bearer ${token}`, now + 25 * 60 * 60 * 1000), false);
  assert.equal(verifyInboxBearerToken(undefined, now), false);
});
