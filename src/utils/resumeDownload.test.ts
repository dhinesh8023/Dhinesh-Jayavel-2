import test from 'node:test';
import assert from 'node:assert/strict';
import { detectResumeDownloadEnv, isPdfByteStream } from './resumeDownload';

test('isPdfByteStream accepts %PDF magic bytes and rejects HTML/empty payloads', () => {
  const validPdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34]);
  const htmlDoc = new TextEncoder().encode('<!doctype html><html></html>');
  const empty = new Uint8Array([]);

  assert.equal(isPdfByteStream(validPdf), true);
  assert.equal(isPdfByteStream(htmlDoc), false);
  assert.equal(isPdfByteStream(empty), false);
});

test('detectResumeDownloadEnv identifies iframe, iOS, and in-app WebView environments', () => {
  const desktopTop = detectResumeDownloadEnv({
    isIframe: false,
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0.0.0 Safari/537.36',
    maxTouchPoints: 0,
  });
  assert.equal(desktopTop.shouldShowNewTabHint, false);

  const aiStudioIframe = detectResumeDownloadEnv({
    isIframe: true,
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0.0.0 Safari/537.36',
    maxTouchPoints: 0,
  });
  assert.equal(aiStudioIframe.isIframe, true);
  assert.equal(aiStudioIframe.shouldShowNewTabHint, true);

  const iosSafari = detectResumeDownloadEnv({
    isIframe: false,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15',
    maxTouchPoints: 5,
  });
  assert.equal(iosSafari.isIosOrInApp, true);
  assert.equal(iosSafari.shouldShowNewTabHint, true);

  const linkedInApp = detectResumeDownloadEnv({
    isIframe: false,
    userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) LinkedInApp',
    maxTouchPoints: 5,
  });
  assert.equal(linkedInApp.isIosOrInApp, true);
});
