// POST /api/subscribe  { email, website }
// Adds the email to the Masculine Path contacts in Resend. Resend's automation
// sends the welcome email (with the nice guy breakdown) and the 5-day sequence.
// Needs RESEND_API_KEY (or resend_api_key) in Vercel; RESEND_SEGMENT_ID is optional.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const body = typeof req.body === 'string' ? safeParse(req.body) : req.body || {};
  const email = String(body.email || '').trim().toLowerCase();

  // Honeypot: real people never fill the hidden "website" field.
  if (body.website) return res.status(200).json({ ok: true });

  if (!EMAIL.test(email) || email.length > 254) {
    return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
  }

  const key = process.env.RESEND_API_KEY || process.env.resend_api_key;
  if (!key) {
    console.error('subscribe: RESEND_API_KEY is not set');
    return res.status(500).json({ ok: false, error: 'Something went wrong. Please try again later.' });
  }

  const contact = { email, unsubscribed: false };
  if (process.env.RESEND_SEGMENT_ID) contact.segments = [{ id: process.env.RESEND_SEGMENT_ID }];

  try {
    const r = await fetch('https://api.resend.com/contacts', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(contact),
    });
    if (r.ok) return res.status(200).json({ ok: true });

    const detail = await r.text();
    // Already on the list: treat it as a success, don't reveal who is subscribed.
    if (r.status === 409 || /already exists/i.test(detail)) return res.status(200).json({ ok: true });

    console.error('subscribe: Resend error', r.status, detail);
    return res.status(502).json({ ok: false, error: 'Something went wrong. Please try again later.' });
  } catch (err) {
    console.error('subscribe: request failed', err);
    return res.status(502).json({ ok: false, error: 'Something went wrong. Please try again later.' });
  }
}

function safeParse(s) {
  try { return JSON.parse(s); } catch { return {}; }
}
