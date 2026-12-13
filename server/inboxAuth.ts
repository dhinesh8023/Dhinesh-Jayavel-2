import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export interface InboxAuthRecord {
  salt: string;
  hash: string;
  claimedAt: string;
}

export interface InboxAuthStatus {
  claimed: boolean;
  envConfigured: boolean;
}

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
const EPHEMERAL_SECRET = crypto.randomBytes(32);

function getSigningSecret(): Buffer {
  const configured = (process.env.SESSION_SECRET || '').trim();
  if (configured.length >= 16) {
    return crypto.createHash('sha256').update(configured).digest();
  }
  return EPHEMERAL_SECRET;
}

export function hashPasscode(passcode: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64);
  return { salt, hash: derived.toString('hex') };
}

export function verifyPasscodeHash(passcode: string, saltHex: string, expectedHashHex: string): boolean {
  try {
    const derived = crypto.scryptSync(passcode, saltHex, 64);
    const expected = Buffer.from(expectedHashHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function verifyPlaintextConstantTime(candidate: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(candidate).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

export function issueInboxBearerToken(nowMs: number = Date.now()): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: 'portfolio-owner',
      iat: nowMs,
      exp: nowMs + TOKEN_TTL_MS,
      nonce: crypto.randomBytes(8).toString('hex'),
    }),
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyInboxBearerToken(authHeader: string | undefined, nowMs: number = Date.now()): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return false;

  const payloadB64 = token.slice(0, dotIdx);
  const sigB64 = token.slice(dotIdx + 1);
  if (!payloadB64 || !sigB64) return false;

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payloadB64)
    .digest('base64url');

  const actualBuf = Buffer.from(sigB64);
  const expectedBuf = Buffer.from(expectedSig);
  if (actualBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(actualBuf, expectedBuf)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf-8')) as {
      sub?: string;
      exp?: number;
    };
    if (parsed.sub !== 'portfolio-owner') return false;
    if (typeof parsed.exp !== 'number' || nowMs >= parsed.exp) return false;
    return true;
  } catch {
    return false;
  }
}

export function getAuthFilePath(dataDir: string): string {
  return path.join(dataDir, 'inbox-auth.json');
}

export function readAuthRecord(authFile: string): InboxAuthRecord | null {
  try {
    if (!fs.existsSync(authFile)) return null;
    const raw = JSON.parse(fs.readFileSync(authFile, 'utf-8')) as Partial<InboxAuthRecord>;
    if (typeof raw.salt === 'string' && typeof raw.hash === 'string') {
      return {
        salt: raw.salt,
        hash: raw.hash,
        claimedAt: typeof raw.claimedAt === 'string' ? raw.claimedAt : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function getInboxAuthStatus(authFile: string): InboxAuthStatus {
  const envPass = (process.env.CONTACT_INBOX_PASSCODE || '').trim();
  const record = readAuthRecord(authFile);
  return {
    claimed: envPass.length > 0 || record !== null,
    envConfigured: envPass.length > 0,
  };
}

export function claimOwnerPasscode(
  authFile: string,
  passcode: string,
): { ok: true; token: string } | { ok: false; status: number; error: string } {
  const envPass = (process.env.CONTACT_INBOX_PASSCODE || '').trim();
  if (envPass.length > 0) {
    return { ok: false, status: 409, error: 'Owner passcode is already configured on the server.' };
  }
  const existing = readAuthRecord(authFile);
  if (existing) {
    return { ok: false, status: 409, error: 'Owner inbox passcode has already been claimed.' };
  }

  const trimmed = passcode.trim();
  if (trimmed.length < 6 || trimmed.length > 64) {
    return { ok: false, status: 400, error: 'Passcode must be between 6 and 64 characters.' };
  }

  const { salt, hash } = hashPasscode(trimmed);
  const record: InboxAuthRecord = {
    salt,
    hash,
    claimedAt: new Date().toISOString(),
  };

  fs.mkdirSync(path.dirname(authFile), { recursive: true });
  fs.writeFileSync(authFile, JSON.stringify(record, null, 2), { flag: 'wx' });
  return { ok: true, token: issueInboxBearerToken() };
}

export function unlockWithPasscode(
  authFile: string,
  passcode: string,
): { ok: true; token: string } | { ok: false; status: number; error: string } {
  const trimmed = passcode.trim();
  if (!trimmed) {
    return { ok: false, status: 400, error: 'Please enter your owner passcode.' };
  }

  // Configured env passcode always overrides any claimed fallback hash
  const envPass = (process.env.CONTACT_INBOX_PASSCODE || '').trim();
  if (envPass.length > 0) {
    if (verifyPlaintextConstantTime(trimmed, envPass)) {
      return { ok: true, token: issueInboxBearerToken() };
    }
    return { ok: false, status: 401, error: 'Incorrect owner passcode.' };
  }

  const record = readAuthRecord(authFile);
  if (!record) {
    return { ok: false, status: 404, error: 'Owner passcode has not been set up yet.' };
  }

  if (verifyPasscodeHash(trimmed, record.salt, record.hash)) {
    return { ok: true, token: issueInboxBearerToken() };
  }
  return { ok: false, status: 401, error: 'Incorrect owner passcode.' };
}
