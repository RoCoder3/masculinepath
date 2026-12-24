// POST /api/subscribe  { email, website }
// Adds the email to the "General" list in Masculine Path's Resend account, the list
// the newsletter goes to. Then Resend's automation "MP welcome: breakdown + 3 stories"
// sends the welcome email (with the nice guy breakdown) and 3 story emails, one a day.
// Needs RESEND_API_KEY (Full access) in Vercel.

const GENERAL_LIST = '1e4bcc1e-9208-4daf-8987-f127d97c3b82';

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

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error('subscribe: RESEND_API_KEY is not set');
    return res.status(500).json({ ok: false, error: 'Something went wrong. Please try again later.' });
  }

  const contact = { email, unsubscribed: false, segments: [{ id: GENERAL_LIST }] };

  try {
    const r = await fetch('https://api.resend.com/contacts', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(contact),
    });
    if (r.ok) {
      // New contact: start the welcome automation (trigger event "breakdown.signup").
      // A man who signs up twice is already on the list and does not get the sequence again.
      const ev = await fetch('https://api.resend.com/events/send', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${key}`,
          'Content-Type': 'application/json',
          'Idempotency-Key': `breakdown-signup/${email}`,
        },
        body: JSON.stringify({ event: 'breakdown.signup', email, payload: { source: 'breakdown' } }),
      });
      if (!ev.ok) console.error('subscribe: event error', ev.status, await ev.text());
      return res.status(200).json({ ok: true });
    }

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
