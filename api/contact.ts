import { endpoint, HttpError } from '../server/http.js';

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export default endpoint('POST', async ({ body, env }) => {
  const resendApiKey = env.RESEND_API_KEY;
  const contactToEmail = env.CONTACT_TO_EMAIL || 'kaushalkr.585@gmail.com';
  const resendFrom = env.RESEND_FROM || 'Kaushal XP Portfolio <onboarding@resend.dev>';
  const field = (key: string, limit: number) =>
    typeof body[key] === 'string' ? body[key].trim().slice(0, limit) : '';
  const name = field('name', 120);
  const email = field('email', 160);
  const rawSubject = field('subject', 200);
  const message = field('message', 10_000);
  if (!name || !email || !message || /[\r\n]/.test(name + rawSubject)) {
    throw new HttpError(400, 'Please provide a name, email and message.');
  }
  if (!/^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]+$/.test(email)) {
    throw new HttpError(400, 'Please provide a valid email address.');
  }
  if (!resendApiKey) throw new HttpError(503, 'Email delivery is not configured.');
  const finalSubject = rawSubject
    ? `[Portfolio XP] ${rawSubject}`
    : `[Portfolio XP] New message from ${name}`;
  const textBody = `New message from KaushalKumar XP Portfolio\n\nFrom: ${name} <${email}>\nSubject: ${rawSubject || '(No subject)'}\n\n${message}`;
  const htmlBody = `<div style="font-family:Tahoma,Arial,sans-serif;color:#111;max-width:600px;">
  <h2 style="margin:0 0 12px;color:#0054e3;">New message from KaushalKumar XP</h2>
  <p style="margin:4px 0;"><strong>From:</strong> ${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</p>
  <p style="margin:4px 0 14px;"><strong>Subject:</strong> ${escapeHtml(rawSubject || '(No subject)')}</p>
  <div style="padding:12px 14px;background:#f4f8fc;border:1px solid #c6deee;border-radius:4px;white-space:pre-wrap;line-height:1.5;">${escapeHtml(message)}</div>
</div>`;

  const upstream = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    signal: AbortSignal.timeout(12_000),
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: resendFrom,
      to: [contactToEmail],
      reply_to: email,
      subject: finalSubject,
      text: textBody,
      html: htmlBody,
    }),
  });
  if (!upstream.ok) throw new HttpError(502, 'Email delivery failed. Please try again later.');
  const data = await upstream.json() as { id: string };
  return { ok: true, id: data.id };
});
