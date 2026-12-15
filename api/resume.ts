import { buildResumeResponseHeaders, readResumeAsset } from '../server/resumeAsset';

export default function handler(
  req: { method?: string; query?: Record<string, string | string[] | undefined> },
  res: {
    status: (code: number) => {
      json: (data: unknown) => void;
      send: (body: Buffer) => void;
    };
    setHeader: (name: string, value: string) => void;
  },
) {
  if (req.method && req.method !== 'GET' && req.method !== 'HEAD') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  const asset = readResumeAsset();
  if (asset.ok === false) {
    res.status(404).json({ ok: false, error: asset.error });
    return;
  }

  const viewParam = req.query?.view;
  const inlineView = viewParam === '1' || viewParam === 'true';
  const headers = buildResumeResponseHeaders(inlineView, asset.buffer.byteLength);
  for (const [key, value] of Object.entries(headers)) {
    res.setHeader(key, value);
  }

  res.status(200).send(asset.buffer);
}
