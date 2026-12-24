# Masculine Path · landing page

The site at masculinepath.men. One page with three jobs, in this order: a hook, what Dragos helps
with, and a way to book a free 30-minute discovery call.

Static HTML, CSS and vanilla JS. No build step, no dependencies. Vercel deploys this repo:
a push to `main` goes to production, any other branch gets a preview.

## Files

- `index.html` · the page, in this order: hero, the pain, who I am, how it starts (the discovery
  call, 3 steps), is this you (a list he can tap; nothing is saved or sent), what we work on
  (3 areas), why it goes deeper, FAQ, and the closing CTA with the Cal.com calendar, then the footer
- `style.css` · Dark Stone look: black, stone, Archivo (self-hosted in `fonts/`). Thin and narrow
  letters are the nice guy, heavy and wide letters are the man he becomes. The block marked `FIT` at
  the end holds the measured size of each title line, so all lines of a title have the same length.
  After a change to a title's text, measure again with `build.sh` in Dragos's project folder
  (`research/2026-12-23_branding/website-proposal/`)
- `script.js` · booking link, the Cal.com inline embed, the bar with the button, the list he can
  tap, and the motion on scroll
- `privacy.html` and `privacy.css` · the privacy page, with its own style file
- `breakdown.html` · masculinepath.men/breakdown: email signup for the nice guy breakdown, which also adds the man to the newsletter.
  No page links to it on purpose: Dragoș sends the link by DM to men who comment "nice guy"
- `api/subscribe.mjs` · the Vercel function behind that form: adds the email to the General list in Masculine Path's Resend account and starts the
  welcome sequence. Reads the key from the Vercel environment variable `RESEND_API_KEY`; it must be a Full access key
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
- Nothing is pinned: the page always moves with the scroll. A slow phone draws fewer moving lines
  for each frame, so the scroll stays smooth
- No request to another server until the calendar comes near (Cal.com)
