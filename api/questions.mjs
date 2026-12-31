// POST /api/questions  { name, email, problem, last_time, afraid, since, sounds_like[], tried, nothing_changes, one_thing, going_on, website }
// Sends the answers of the questionnaire (/questions) to Dragoș by email, with the man's
// address as Reply-To. The answers are personal: they are never written to the logs.
// Needs RESEND_API_KEY in Vercel.

const FROM = 'Masculine Path <dragoscoaching@masculinepath.men>';
const TO = 'dragoscoaching@gmail.com';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX = 6000;

const QUESTIONS = [
  ['problem', 'What is the one problem you want to talk about?'],
  ['last_time', 'The last time it happened, from the beginning. What did he feel, what did he do?'],
  ['afraid', 'What was he afraid would happen?'],
  ['since', 'When did he first notice it? Has it always been there?'],
  ['sounds_like', 'Which of these sound like him?'],
  ['tried', 'What has he already tried, read or watched, and what happened?'],
  ['nothing_changes', 'What happens if nothing changes?'],
  ['one_thing', 'If only one thing changes after the call, what must it be, and why?'],
  ['going_on', 'Anything going on in his life right now?'],
];

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }
  const body = (typeof req.body === 'string' ? safeParse(req.body) : req.body) || {};

  // Honeypot: real people never fill the hidden "website" field.
  if (body.website) return res.status(200).json({ ok: true });

  const name = clean(body.name, 100).replace(/\s+/g, ' ');
  const email = clean(body.email, 254).toLowerCase();
  if (!name) return res.status(400).json({ ok: false, error: 'Please enter your name.' });
  if (!EMAIL.test(email)) return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
  if (!clean(body.problem)) return res.status(400).json({ ok: false, error: 'Please answer the first question.' });

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error('questions: RESEND_API_KEY is not set');
    return res.status(500).json({ ok: false, error: FAILED });
  }

  const answers = QUESTIONS.map(([id, q], i) => {
    const v = Array.isArray(body[id]) ? body[id].slice(0, 20).map((x) => '- ' + clean(x, 200)).join('\n') : clean(body[id]);
    return `${i + 1}. ${q}\n\n${v || '(no answer)'}`;
  });
  const text = [
    `${name} (${email}) completed the questionnaire for the 90-minute call.`,
    ...answers,
  ].join('\n\n\n');

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM, to: [TO], reply_to: email, subject: `Questionnaire completed: ${name}, 90-minute call`, text }),
    });
    if (r.ok) return res.status(200).json({ ok: true });
    console.error('questions: Resend error', r.status);
  } catch {
    console.error('questions: request failed');
  }
  return res.status(502).json({ ok: false, error: FAILED });
}

const FAILED = 'Your answers were not sent. They are still here on the page, so please try again in a minute.';

function clean(v, max = MAX) {
  return typeof v === 'string' ? v.replace(/\r\n/g, '\n').trim().slice(0, max) : '';
}
function safeParse(s) {
  try { return JSON.parse(s); } catch { return {}; }
}
