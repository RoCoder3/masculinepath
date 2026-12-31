# Masculine Path · landing page

The site at masculinepath.men. One page with three jobs, in this order: a hook, what Dragos helps
with, and a way to book a free 30-minute discovery call.

Static HTML, CSS and vanilla JS. No build step, no dependencies. Vercel deploys this repo:
a push to `main` goes to production, any other branch gets a preview.

## Files

- `index.html` · the page, in this order: hero, the pain, who I am, how it starts (the discovery
  call, 3 steps), is this you (a list he can tap; nothing is saved or sent), what we work on
  (3 areas), why it goes deeper, the offer (the 12 weeks, price, guarantee), FAQ, and the closing CTA with the Cal.com calendar, then the footer
- `style.css` · the look "White ink on black": black, stone and one pale blue pen. In a title, `.a` is
  the strong voice (heavy Archivo capitals) and `.b` is the quiet one (Newsreader italic). `--t` is the
  size of a title. The pen marks are inline SVG with the class `pen`; the handwriting is the font
  La Belle Aurore until Dragoș's own handwriting replaces it. All fonts are self-hosted in `fonts/`
- `script.js` · booking link, the Cal.com inline embed, the bar with the button, the list he can
  tap, and the motion on scroll (the pen draws each mark once, and words light up)
- `privacy.html` and `privacy.css` · the privacy page, with its own style file
- `breakdown.html` · masculinepath.men/breakdown: email signup for the nice guy breakdown, which also adds the man to the newsletter.
  No page links to it on purpose: Dragoș sends the link by DM to men who comment "nice guy"
- `api/subscribe.mjs` · the Vercel function behind that form: adds the email to the General list in Masculine Path's Resend account and starts the
  welcome sequence. Reads the key from the Vercel environment variable `RESEND_API_KEY`; it must be a Full access key
- `one-call.html` · masculinepath.men/one-call: one 90-minute call about one problem, USD 90. The main page links to it under the price
- `questions.html` · masculinepath.men/questions: the 9 questions he answers before that call. A draft stays in his browser until he sends it
- `api/questions.mjs` · the Vercel function behind the questions: emails the answers to Dragoș through Resend and never logs them
- `vercel.json` · clean URLs, so /breakdown and /privacy work without .html
- `404.html` · the page a man sees at an address that does not exist
- `favicon.svg` · one stone stroke on black
- `og.png` · 1200x630 social preview image

## The booking link lives in one place

`script.js`, top of the file:

```js
const BOOKING_URL = "https://cal.com/dragos-masculinepath/call-with-dragos";
const INLINE_EMBED = true;
```

Every "Book your free call" button gets its link from `BOOKING_URL`. When it is a cal.com
link and `INLINE_EMBED` is true, the Cal.com inline calendar loads under the final CTA (lazily,
when that section comes near the viewport), using the same event, dark theme and the stone
accent. Set `INLINE_EMBED` to `false` to keep the buttons only. If `BOOKING_URL` ever contains
`REPLACE-ME`, the buttons fall back to the Instagram DM link and the embed stays hidden.

## Editing copy

The copy is written to the brand's voice and claims rules (no outcome promises, no therapy
language, pro-man and never anti-woman). The approved text is kept in Dragos's project folder,
not in this repo. Change copy there first, then here.

## Accessibility and performance notes

- Semantic landmarks, one `h1`, skip link, visible focus rings
- Small secondary copy uses `--soft` (`#adadad`) on black
- `prefers-reduced-motion` gives a complete, still page; content is visible without JS
- Nothing is pinned: the page always moves with the scroll
- No request to another server until the calendar comes near (Cal.com)
