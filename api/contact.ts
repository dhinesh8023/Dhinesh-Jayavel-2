import { validateContactInput } from '../src/utils/contactDelivery';
import { dispatchContactMessage } from '../server/contactDispatcher';

export default async function handler(
  req: { method?: string; body?: unknown },
  res: { status: (code: number) => { json: (data: unknown) => void } },
) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  const check = validateContactInput(req.body);
  if (!check.valid || !check.data) {
    res.status(400).json({ ok: false, error: check.error });
    return;
  }

  const receivedAt = new Date().toISOString();
  const id = `msg_${Date.now()}`;
  const result = await dispatchContactMessage(check.data, id, receivedAt);
  res.status(200).json(result);
}
