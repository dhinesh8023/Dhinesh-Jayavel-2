import fs from 'node:fs';
import path from 'node:path';

export const RESUME_FILENAME = 'Dhinesh_Jayavel_Resume.pdf';

export function resolveResumeFilePath(rootDir = process.cwd()): string | null {
  const candidates = [
    path.resolve(rootDir, 'public', 'assets', RESUME_FILENAME),
    path.resolve(rootDir, 'dist', 'assets', RESUME_FILENAME),
    path.resolve(rootDir, 'assets', RESUME_FILENAME),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

export function buildResumeResponseHeaders(inlineView: boolean, byteLength: number): Record<string, string> {
  const disposition = inlineView ? 'inline' : 'attachment';
  return {
    'Content-Type': 'application/pdf',
    'Content-Disposition': `${disposition}; filename="${RESUME_FILENAME}"; filename*=UTF-8''${encodeURIComponent(RESUME_FILENAME)}`,
    'Content-Length': String(byteLength),
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Expose-Headers': 'Content-Disposition, Content-Length',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'public, max-age=3600',
  };
}

export function readResumeAsset(rootDir = process.cwd()): {
  ok: true;
  filePath: string;
  buffer: Buffer;
} | {
  ok: false;
  error: string;
} {
  const filePath = resolveResumeFilePath(rootDir);
  if (!filePath) {
    return { ok: false, error: 'Resume PDF asset not found.' };
  }
  const buffer = fs.readFileSync(filePath);
  if (buffer.byteLength < 100 || buffer.subarray(0, 4).toString('ascii') !== '%PDF') {
    return { ok: false, error: 'Resume file is corrupted or not a valid PDF.' };
  }
  return { ok: true, filePath, buffer };
}
