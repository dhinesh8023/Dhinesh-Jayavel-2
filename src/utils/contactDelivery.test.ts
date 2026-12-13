import test from 'node:test';
import assert from 'node:assert/strict';
import {
  escapeHtml,
  formatEmailHtml,
  formatEmailSubject,
  formatEmailText,
  formatWhatsAppText,
  isValidSubmissionId,
  validateContactInput,
} from './contactDelivery';

test('validateContactInput validates required fields and normalizes channel', () => {
  const missing = validateContactInput({
    name: 'A',
    email: 'not-an-email',
    message: 'short',
  });
  assert.equal(missing.valid, false);

  const badPhone = validateContactInput({
    name: 'Alex Morgan',
    email: 'alex@example.com',
    phone: '<script>',
    message: 'Interested in collaborating on a web engineering build.',
  });
  assert.equal(badPhone.valid, false);

  const ok = validateContactInput({
    name: '  Alex Morgan  ',
    email: '  alex@example.com ',
    phone: ' +91 98765 43210 ',
    subject: '  Full Stack Role  ',
    message: '  Hello Dhinesh, let us connect about a Full Stack internship.  ',
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.data?.channel, 'both');
  assert.equal(ok.data?.name, 'Alex Morgan');
  assert.equal(ok.data?.phone, '+91 98765 43210');
});

test('escapeHtml & formatEmailHtml prevent HTML/script injection', () => {
  assert.equal(escapeHtml('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
  const html = formatEmailHtml(
    {
      name: '<img src=x onerror=alert(1)>',
      email: 'tester@example.com',
      phone: '',
      subject: '<b>Test</b>',
      message: 'Line 1\n<script>bad()</script>',
    },
    '2026-12-10T10:00:00.000Z',
  );
  assert.equal(html.includes('<script>'), false);
  assert.equal(html.includes('<img'), false);
  assert.equal(html.includes('&lt;script&gt;bad()&lt;/script&gt;'), true);
});

test('formatEmailSubject, formatEmailText, and formatWhatsAppText include all details', () => {
  const sample = {
    name: 'Priya Nair',
    email: 'priya@company.io',
    phone: '+91 99887 76655',
    subject: 'UI/UX Design',
    message: 'We would love to work with you on our product dashboard.',
  };

  assert.equal(formatEmailSubject(sample), '[Portfolio Contact] UI/UX Design — Priya Nair');
  const mailText = formatEmailText(sample);
  assert.equal(mailText.includes('Priya Nair'), true);
  assert.equal(mailText.includes('priya@company.io'), true);
  assert.equal(mailText.includes('+91 99887 76655'), true);

  const waText = formatWhatsAppText(sample);
  assert.equal(waText.includes('*New Portfolio Message for Dhinesh Jayavel*'), true);
  assert.equal(waText.includes('*Phone/WhatsApp:* +91 99887 76655'), true);
  assert.equal(waText.includes('We would love to work with you on our product dashboard.'), true);
});

test('isValidSubmissionId accepts clean server IDs and rejects path traversal', () => {
  assert.equal(isValidSubmissionId('msg_1765359900123'), true);
  assert.equal(isValidSubmissionId('../etc/passwd'), false);
  assert.equal(isValidSubmissionId('msg_123;rm -rf'), false);
});
