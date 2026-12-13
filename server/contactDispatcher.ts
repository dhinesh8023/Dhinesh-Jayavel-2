import net from 'node:net';
import nodemailer from 'nodemailer';
import {
  OWNER_CONTACT,
  formatEmailHtml,
  formatEmailSubject,
  formatEmailText,
  formatWhatsAppText,
  type ChannelDeliveryResult,
  type ContactApiResponse,
  type ValidatedContactPayload,
} from '../src/utils/contactDelivery';

function isPrivateOrLocalHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === 'localhost' ||
    lower === '127.0.0.1' ||
    lower === '::1' ||
    lower === '0.0.0.0' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal')
  ) {
    return true;
  }
  const ipVer = net.isIP(lower);
  if (ipVer === 4) {
    const parts = lower.split('.').map(Number);
    if (parts[0] === 10 || parts[0] === 127 || parts[0] === 0) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127) return true;
  }
  if (ipVer === 6 && (lower.startsWith('fc') || lower.startsWith('fd') || lower.startsWith('fe80:'))) {
    return true;
  }
  return false;
}

function isAllowedWebhookUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    return !isPrivateOrLocalHost(parsed.hostname);
  } catch {
    return false;
  }
}

export function getConfiguredProviders(): {
  emailConfigured: boolean;
  whatsappConfigured: boolean;
} {
  const hasGmailSmtp = Boolean((process.env.GMAIL_APP_PASSWORD || '').trim());
  const hasResend = Boolean((process.env.RESEND_API_KEY || '').trim());
  const hasEmailHook = Boolean(
    (process.env.FORMSPREE_ENDPOINT || process.env.CONTACT_WEBHOOK_URL || '').trim(),
  );

  const hasWaCloud = Boolean(
    (process.env.WHATSAPP_ACCESS_TOKEN || '').trim() &&
      (process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim(),
  );
  const hasTwilioWa = Boolean(
    (process.env.TWILIO_ACCOUNT_SID || '').trim() &&
      (process.env.TWILIO_AUTH_TOKEN || '').trim() &&
      (process.env.TWILIO_WHATSAPP_FROM || '').trim(),
  );
  const hasCallMeBot = Boolean((process.env.CALLMEBOT_APIKEY || '').trim());
  const hasWaHook = Boolean((process.env.WHATSAPP_WEBHOOK_URL || '').trim());

  return {
    emailConfigured: hasGmailSmtp || hasResend || hasEmailHook,
    whatsappConfigured: hasWaCloud || hasTwilioWa || hasCallMeBot || hasWaHook,
  };
}

async function deliverEmail(
  data: ValidatedContactPayload,
  receivedAtIso: string,
  recipientEmail: string,
): Promise<ChannelDeliveryResult> {
  if (data.channel === 'whatsapp') {
    return {
      requested: false,
      sent: false,
      provider: 'none',
      mode: 'skipped',
      destination: recipientEmail,
      detail: 'Email skipped per selected channel.',
    };
  }

  const gmailPass = (process.env.GMAIL_APP_PASSWORD || '').trim();
  const gmailUser = (process.env.GMAIL_USER || recipientEmail).trim();

  if (gmailPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        auth: {
          user: gmailUser,
          pass: gmailPass,
        },
      });
      await transporter.sendMail({
        from: `"${data.name.replace(/["\r\n]/g, '')} via Portfolio" <${gmailUser}>`,
        to: recipientEmail,
        replyTo: data.email.replace(/[\r\n]/g, ''),
        subject: formatEmailSubject(data),
        text: formatEmailText(data, receivedAtIso),
        html: formatEmailHtml(data, receivedAtIso),
      });
      return {
        requested: true,
        sent: true,
        provider: 'gmail-smtp',
        mode: 'automated',
        destination: recipientEmail,
        detail: `Delivered straight to ${recipientEmail}.`,
      };
    } catch (err) {
      console.error('Gmail SMTP delivery failed:', err);
    }
  }

  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  if (resendKey) {
    try {
      const fromEmail =
        (process.env.RESEND_FROM_EMAIL || '').trim() ||
        'Portfolio Contact <onboarding@resend.dev>';
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [recipientEmail],
          reply_to: data.email,
          subject: formatEmailSubject(data),
          text: formatEmailText(data, receivedAtIso),
          html: formatEmailHtml(data, receivedAtIso),
        }),
      });
      if (resendRes.ok) {
        return {
          requested: true,
          sent: true,
          provider: 'resend',
          mode: 'automated',
          destination: recipientEmail,
          detail: `Delivered straight to ${recipientEmail}.`,
        };
      }
    } catch (err) {
      console.error('Resend delivery failed:', err);
    }
  }

  const webhook = (
    process.env.FORMSPREE_ENDPOINT ||
    process.env.CONTACT_WEBHOOK_URL ||
    ''
  ).trim();
  if (webhook && isAllowedWebhookUrl(webhook)) {
    try {
      const hookRes = await fetch(webhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          phone: data.phone,
          subject: data.subject,
          message: data.message,
          to: recipientEmail,
          receivedAt: receivedAtIso,
        }),
      });
      if (hookRes.ok) {
        return {
          requested: true,
          sent: true,
          provider: 'webhook',
          mode: 'automated',
          destination: recipientEmail,
          detail: `Delivered straight to ${recipientEmail}.`,
        };
      }
    } catch (err) {
      console.error('Webhook email forwarding failed:', err);
    }
  }

  return {
    requested: true,
    sent: false,
    provider: 'server-inbox',
    mode: 'queued',
    destination: recipientEmail,
    detail: `Saved in Portfolio Inbox. Add GMAIL_APP_PASSWORD or RESEND_API_KEY in Secrets for instant email push.`,
  };
}

async function deliverWhatsApp(
  data: ValidatedContactPayload,
  receivedAtIso: string,
  whatsappDigits: string,
): Promise<ChannelDeliveryResult> {
  if (data.channel === 'gmail') {
    return {
      requested: false,
      sent: false,
      provider: 'none',
      mode: 'skipped',
      destination: OWNER_CONTACT.whatsappDisplay,
      detail: 'WhatsApp skipped per selected channel.',
    };
  }

  const waToken = (process.env.WHATSAPP_ACCESS_TOKEN || '').trim();
  const waPhoneId = (process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim();
  if (waToken && waPhoneId) {
    try {
      const waRes = await fetch(
        `https://graph.facebook.com/v21.0/${encodeURIComponent(waPhoneId)}/messages`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${waToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: whatsappDigits,
            type: 'text',
            text: { body: formatWhatsAppText(data) },
          }),
        },
      );
      if (waRes.ok) {
        return {
          requested: true,
          sent: true,
          provider: 'whatsapp-cloud',
          mode: 'automated',
          destination: OWNER_CONTACT.whatsappDisplay,
          detail: `Delivered directly to WhatsApp (${OWNER_CONTACT.whatsappDisplay}).`,
        };
      }
    } catch (err) {
      console.error('WhatsApp Cloud API delivery failed:', err);
    }
  }

  const twilioSid = (process.env.TWILIO_ACCOUNT_SID || '').trim();
  const twilioToken = (process.env.TWILIO_AUTH_TOKEN || '').trim();
  const twilioFrom = (process.env.TWILIO_WHATSAPP_FROM || '').trim();
  if (twilioSid && twilioToken && twilioFrom) {
    try {
      const fromFormatted = twilioFrom.startsWith('whatsapp:') ? twilioFrom : `whatsapp:${twilioFrom}`;
      const toFormatted = `whatsapp:+${whatsappDigits}`;
      const formBody = new URLSearchParams({
        From: fromFormatted,
        To: toFormatted,
        Body: formatWhatsAppText(data),
      });
      const basicAuth = Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64');
      const twilioRes = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(twilioSid)}/Messages.json`,
        {
          method: 'POST',
          headers: {
            Authorization: `Basic ${basicAuth}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: formBody.toString(),
        },
      );
      if (twilioRes.ok) {
        return {
          requested: true,
          sent: true,
          provider: 'twilio-whatsapp',
          mode: 'automated',
          destination: OWNER_CONTACT.whatsappDisplay,
          detail: `Delivered directly to WhatsApp (${OWNER_CONTACT.whatsappDisplay}).`,
        };
      }
    } catch (err) {
      console.error('Twilio WhatsApp delivery failed:', err);
    }
  }

  const callMeBotKey = (process.env.CALLMEBOT_APIKEY || '').trim();
  const callMeBotPhone = (process.env.CALLMEBOT_PHONE || whatsappDigits).replace(/[^\d]/g, '');
  if (callMeBotKey && callMeBotPhone) {
    try {
      const params = new URLSearchParams({
        phone: callMeBotPhone,
        text: formatWhatsAppText(data),
        apikey: callMeBotKey,
      });
      const cmbRes = await fetch(`https://api.callmebot.com/whatsapp.php?${params.toString()}`);
      if (cmbRes.ok) {
        return {
          requested: true,
          sent: true,
          provider: 'callmebot-whatsapp',
          mode: 'automated',
          destination: OWNER_CONTACT.whatsappDisplay,
          detail: `Delivered directly to WhatsApp (${OWNER_CONTACT.whatsappDisplay}).`,
        };
      }
    } catch (err) {
      console.error('CallMeBot WhatsApp delivery failed:', err);
    }
  }

  const waWebhook = (process.env.WHATSAPP_WEBHOOK_URL || '').trim();
  if (waWebhook && isAllowedWebhookUrl(waWebhook)) {
    try {
      const hookRes = await fetch(waWebhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          to: whatsappDigits,
          name: data.name,
          email: data.email,
          phone: data.phone,
          subject: data.subject,
          message: data.message,
          text: formatWhatsAppText(data),
          receivedAt: receivedAtIso,
        }),
      });
      if (hookRes.ok) {
        return {
          requested: true,
          sent: true,
          provider: 'whatsapp-webhook',
          mode: 'automated',
          destination: OWNER_CONTACT.whatsappDisplay,
          detail: `Delivered directly to WhatsApp (${OWNER_CONTACT.whatsappDisplay}).`,
        };
      }
    } catch (err) {
      console.error('WhatsApp webhook delivery failed:', err);
    }
  }

  return {
    requested: true,
    sent: false,
    provider: 'server-inbox',
    mode: 'queued',
    destination: OWNER_CONTACT.whatsappDisplay,
    detail: `Saved in Portfolio Inbox. Add CALLMEBOT_APIKEY, TWILIO_*, or WHATSAPP_ACCESS_TOKEN in Secrets for instant WhatsApp push.`,
  };
}

export async function dispatchContactMessage(
  data: ValidatedContactPayload,
  submissionId: string,
  receivedAtIso: string,
): Promise<ContactApiResponse> {
  const recipientEmail = (process.env.CONTACT_RECIPIENT_EMAIL || OWNER_CONTACT.email).trim();
  const whatsappDigits =
    (process.env.WHATSAPP_RECIPIENT || OWNER_CONTACT.whatsappDigits).replace(/[^\d]/g, '') ||
    OWNER_CONTACT.whatsappDigits;

  const [gmail, whatsapp] = await Promise.all([
    deliverEmail(data, receivedAtIso, recipientEmail),
    deliverWhatsApp(data, receivedAtIso, whatsappDigits),
  ]);

  let summaryMessage = `Message received directly in ${OWNER_CONTACT.name}'s Portfolio Inbox!`;
  if (gmail.sent && whatsapp.sent) {
    summaryMessage = `Sent directly to ${OWNER_CONTACT.name}'s Gmail and WhatsApp!`;
  } else if (gmail.sent && !whatsapp.requested) {
    summaryMessage = `Sent directly to ${recipientEmail}!`;
  } else if (whatsapp.sent && !gmail.requested) {
    summaryMessage = `Sent directly to ${OWNER_CONTACT.whatsappDisplay} on WhatsApp!`;
  } else if (gmail.sent && whatsapp.requested) {
    summaryMessage = `Delivered directly to Gmail (${recipientEmail}) and saved to Owner Inbox for WhatsApp.`;
  } else if (whatsapp.sent && gmail.requested) {
    summaryMessage = `Delivered directly to WhatsApp (${OWNER_CONTACT.whatsappDisplay}) and saved to Owner Inbox for Gmail.`;
  }

  return {
    ok: true,
    id: submissionId,
    channel: data.channel,
    message: summaryMessage,
    delivery: { gmail, whatsapp },
  };
}
