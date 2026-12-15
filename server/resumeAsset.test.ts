import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildResumeResponseHeaders,
  readResumeAsset,
  RESUME_FILENAME,
} from './resumeAsset';

test('readResumeAsset locates and validates Dhinesh_Jayavel_Resume.pdf', () => {
  const result = readResumeAsset();
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.ok(result.buffer.byteLength > 10_000, 'Resume PDF should be non-trivial size');
    assert.equal(result.buffer.subarray(0, 4).toString('ascii'), '%PDF');
    assert.ok(result.filePath.endsWith(RESUME_FILENAME));
  }
});

test('buildResumeResponseHeaders returns public attachment headers by default', () => {
  const headers = buildResumeResponseHeaders(false, 102102);
  assert.equal(headers['Content-Type'], 'application/pdf');
  assert.equal(headers['Access-Control-Allow-Origin'], '*');
  assert.match(headers['Content-Disposition'], /^attachment;/);
  assert.match(headers['Content-Disposition'], /Dhinesh_Jayavel_Resume\.pdf/);
  assert.equal(headers['Content-Length'], '102102');
});

test('buildResumeResponseHeaders returns inline disposition when view mode is enabled', () => {
  const headers = buildResumeResponseHeaders(true, 102102);
  assert.match(headers['Content-Disposition'], /^inline;/);
  assert.equal(headers['X-Content-Type-Options'], 'nosniff');
});
