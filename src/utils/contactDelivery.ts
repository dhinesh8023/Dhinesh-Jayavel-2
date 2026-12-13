export type ContactChannel = 'both' | 'gmail' | 'whatsapp';

export interface ValidatedContactPayload {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  channel: ContactChannel;
}

export interface ChannelDeliveryResult {
  requested: boolean;
  sent: boolean;
  provider: string;
  mode: 'automated' | 'queued' | 'skipped';
  destination: string;
  detail: string;
}

export interface ContactApiResponse {
  ok: boolean;
  id?: string;
  error?: string;
  message?: string;
  channel?: ContactChannel;
  delivery?: {
    gmail: ChannelDeliveryResult;
    whatsapp: ChannelDeliveryResult;
  };
}

export interface StoredContactMessage extends ValidatedContactPayload {
  id: string;
  createdAt: string;
  delivery?: {
    gmail: ChannelDeliveryResult;
    whatsapp: ChannelDeliveryResult;
  };
}

export const OWNER_CONTACT = {
  name: 'Dhinesh Jayavel',
  email: 'dhineshjayavel35@gmail.com',
  whatsappDigits: '919363930584',
  whatsappDisplay: '+91 93639 30584',
} as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+\d\s().-]+$/;

export function normalizeChannel(value: unknown): ContactChannel {
  if (value === 'gmail' || value === 'whatsapp' || value === 'both') {
    return value;
  }
  return 'both';
}

export function validateContactInput(body: unknown): {
  valid: boolean;
  error?: string;
  data?: ValidatedContactPayload;
} {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Invalid request payload.' };
  }

  const record = body as Record<string, unknown>;
  const name =
    typeof record.name === 'string' ? record.name.replace(/[\r\n]+/g, ' ').trim() : '';
  const email = typeof record.email === 'string' ? record.email.trim() : '';
  const phone =
    typeof record.phone === 'string' ? record.phone.replace(/[\r\n]+/g, ' ').trim() : '';
  const rawSubject =
    typeof record.subject === 'string' ? record.subject.replace(/[\r\n]+/g, ' ').trim() : '';
  const message = typeof record.message === 'string' ? record.message.trim() : '';
  const channel = normalizeChannel(record.channel);

  if (name.length < 2 || name.length > 100) {
    return { valid: false, error: 'Please provide your name (2–100 characters).' };
  }
  if (!EMAIL_RE.test(email) || email.length > 160) {
    return { valid: false, error: 'Please provide a valid email address.' };
  }
  if (phone.length > 0 && (phone.length < 7 || phone.length > 24 || !PHONE_RE.test(phone))) {
    return {
      valid: false,
      error: 'Please enter a valid phone/WhatsApp number (or leave it blank).',
    };
  }
  const subject = (rawSubject || 'Portfolio Inquiry').slice(0, 140);
  if (message.length < 10 || message.length > 2000) {
    return { valid: false, error: 'Message must be between 10 and 2000 characters.' };
  }

  return {
    valid: true,
    data: {
      name,
      email,
      phone,
      subject,
      message,
      channel,
    },
  };
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatEmailSubject(data: Pick<ValidatedContactPayload, 'name' | 'subject'>): string {
  return `[Portfolio Contact] ${data.subject} — ${data.name}`;
}

export function formatEmailText(
  data: Pick<ValidatedContactPayload, 'name' | 'email' | 'phone' | 'subject' | 'message'>,
  receivedAtIso?: string,
): string {
  const lines = [
    `New portfolio contact message for ${OWNER_CONTACT.name}`,
    '',
    `From: ${data.name}`,
    `Email: ${data.email}`,
  ];
  if (data.phone) {
    lines.push(`Phone / WhatsApp: ${data.phone}`);
  }
  lines.push(`Subject: ${data.subject}`);
  if (receivedAtIso) {
    lines.push(`Received At: ${receivedAtIso}`);
  }
  lines.push('', 'Message:', data.message);
  return lines.join('\n');
}

export function formatEmailHtml(
  data: Pick<ValidatedContactPayload, 'name' | 'email' | 'phone' | 'subject' | 'message'>,
  receivedAtIso?: string,
): string {
  const safeName = escapeHtml(data.name);
  const safeEmail = escapeHtml(data.email);
  const safePhone = data.phone ? escapeHtml(data.phone) : 'Not provided';
  const safeSubject = escapeHtml(data.subject);
  const safeMessageHtml = escapeHtml(data.message).replace(/\r?\n/g, '<br/>');
  const safeTimestamp = receivedAtIso ? escapeHtml(receivedAtIso) : new Date().toISOString();

  return `
<div style="font-family:Inter,Segoe UI,Arial,sans-serif;max-width:620px;margin:0 auto;background:#0f0b18;color:#f5f2fa;border:1px solid #4c1d95;border-radius:14px;overflow:hidden;">
  <div style="background:linear-gradient(90deg,#7e22ce,#c026d3,#d9a441);padding:18px 22px;">
    <p style="margin:0;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:#fdf4ff;font-weight:700;">Portfolio Contact Notification</p>
    <h2 style="margin:6px 0 0;font-size:20px;color:#ffffff;">${safeSubject}</h2>
  </div>
  <div style="padding:20px 22px;">
    <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:16px;">
      <tr><td style="padding:6px 0;color:#c9bedb;width:140px;">Sender Name</td><td style="padding:6px 0;color:#ffffff;font-weight:600;">${safeName}</td></tr>
      <tr><td style="padding:6px 0;color:#c9bedb;">Sender Email</td><td style="padding:6px 0;color:#ff8ae2;">${safeEmail}</td></tr>
      <tr><td style="padding:6px 0;color:#c9bedb;">Phone / WhatsApp</td><td style="padding:6px 0;color:#ffffff;">${safePhone}</td></tr>
      <tr><td style="padding:6px 0;color:#c9bedb;">Received At</td><td style="padding:6px 0;color:#d9a441;font-size:12px;">${safeTimestamp}</td></tr>
    </table>
    <div style="background:#17131d;border:1px solid #30104f;border-radius:10px;padding:14px 16px;font-size:14px;line-height:1.6;color:#f5f2fa;">
      ${safeMessageHtml}
    </div>
  </div>
</div>`.trim();
}

export function formatWhatsAppText(
  data: Pick<ValidatedContactPayload, 'name' | 'email' | 'phone' | 'subject' | 'message'>,
): string {
  const lines = [
    `*New Portfolio Message for ${OWNER_CONTACT.name}*`,
    `*From:* ${data.name}`,
    `*Email:* ${data.email}`,
  ];
  if (data.phone) {
    lines.push(`*Phone/WhatsApp:* ${data.phone}`);
  }
  lines.push(`*Subject:* ${data.subject}`, '', `*Message:*`, data.message);
  return lines.join('\n');
}

export function isValidSubmissionId(id: string): boolean {
  return /^msg_\d{10,16}(_[a-z0-9]{1,8})?$/.test(id);
}
