export interface EnvironmentCheckInput {
  isIframe: boolean;
  userAgent: string;
  maxTouchPoints?: number;
}

export interface ResumeDownloadEnv {
  isIframe: boolean;
  isIosOrInApp: boolean;
  shouldShowNewTabHint: boolean;
}

export interface ResumeDownloadResult {
  ok: boolean;
  method: 'blob' | 'attachment-link' | 'error';
  env: ResumeDownloadEnv;
  viewUrl: string;
  downloadUrl: string;
  error?: string;
}

export function isPdfByteStream(bytes: Uint8Array): boolean {
  if (bytes.byteLength < 4) return false;
  return bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
}

export function detectResumeDownloadEnv(input: EnvironmentCheckInput): ResumeDownloadEnv {
  const ua = input.userAgent || '';
  const isIosDevice =
    /iPad|iPhone|iPod/i.test(ua) ||
    (/Macintosh/i.test(ua) && (input.maxTouchPoints ?? 0) > 1);
  const isInAppWebView =
    /FBAN|FBAV|Instagram|LinkedInApp|Line\/|MicroMessenger|WhatsApp|Snapchat|Twitter|;\s*wv\)/i.test(
      ua,
    );
  const isIosOrInApp = isIosDevice || isInAppWebView;

  return {
    isIframe: Boolean(input.isIframe),
    isIosOrInApp,
    shouldShowNewTabHint: Boolean(input.isIframe) || isIosOrInApp,
  };
}

export function getBrowserResumeEnv(): ResumeDownloadEnv {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return { isIframe: false, isIosOrInApp: false, shouldShowNewTabHint: false };
  }
  let isIframe = false;
  try {
    isIframe = window.self !== window.top;
  } catch {
    isIframe = true;
  }
  return detectResumeDownloadEnv({
    isIframe,
    userAgent: navigator.userAgent || '',
    maxTouchPoints: navigator.maxTouchPoints || 0,
  });
}

export async function triggerResumeDownload(options: {
  apiUrl?: string;
  staticUrl: string;
  filename: string;
}): Promise<ResumeDownloadResult> {
  const apiUrl = options.apiUrl || '/api/resume';
  const viewUrl = `${apiUrl}?view=1`;
  const env = getBrowserResumeEnv();

  const candidateUrls = [apiUrl, options.staticUrl];

  for (const candidate of candidateUrls) {
    try {
      const response = await fetch(candidate, { cache: 'no-store' });
      if (!response.ok) continue;

      const buffer = await response.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      if (!isPdfByteStream(bytes)) continue;

      const blob = new Blob([buffer], { type: 'application/pdf' });
      const blobUrl = URL.createObjectURL(blob);

      try {
        const anchor = document.createElement('a');
        anchor.href = blobUrl;
        anchor.download = options.filename;
        anchor.rel = 'noopener noreferrer';
        anchor.style.display = 'none';
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
      } finally {
        window.setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
      }

      return {
        ok: true,
        method: 'blob',
        env,
        viewUrl: candidate === apiUrl ? viewUrl : options.staticUrl,
        downloadUrl: apiUrl,
      };
    } catch {
      // Try next candidate URL
    }
  }

  // Fallback: trigger direct attachment link if fetch/blob failed
  try {
    const fallbackAnchor = document.createElement('a');
    fallbackAnchor.href = apiUrl;
    fallbackAnchor.download = options.filename;
    fallbackAnchor.target = '_blank';
    fallbackAnchor.rel = 'noopener noreferrer';
    fallbackAnchor.style.display = 'none';
    document.body.appendChild(fallbackAnchor);
    fallbackAnchor.click();
    document.body.removeChild(fallbackAnchor);

    return {
      ok: true,
      method: 'attachment-link',
      env,
      viewUrl: options.staticUrl,
      downloadUrl: apiUrl,
    };
  } catch {
    return {
      ok: false,
      method: 'error',
      env,
      viewUrl: options.staticUrl,
      downloadUrl: apiUrl,
      error: 'Unable to trigger download automatically. Use Open PDF below.',
    };
  }
}
