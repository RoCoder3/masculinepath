/* =====================================================================
   BOOKING. The only place the booking link lives.

   BOOKING_URL is the Cal.com event for the free 30-minute discovery call.
   Every "Book your free call" button on the page uses this value,
   and when it is a cal.com link the inline Cal.com calendar under the
   final CTA uses it too (calLink is derived from the path).
   To change the event, change this one line. Set INLINE_EMBED to false
   to keep the buttons only.

   Safety net: if this is ever set back to a placeholder containing
   "REPLACE-ME", the buttons fall back to the Instagram DM link and the
   embed stays hidden.
   ===================================================================== */
const BOOKING_URL = "https://cal.com/dragos-masculinepath/call-with-dragos";
const INLINE_EMBED = true;

const INSTAGRAM_DM_URL = "https://ig.me/m/dragosmasculinity";

(function () {
  "use strict";

  const isPlaceholder = /REPLACE-ME/i.test(BOOKING_URL);
  let calLink = null;
  try {
    const u = new URL(BOOKING_URL);
    if (!isPlaceholder && /(^|\.)cal\.com$/i.test(u.hostname)) {
      calLink = u.pathname.replace(/^\/+|\/+$/g, "");
    }
  } catch (e) { /* malformed URL: buttons fall back below */ }

  const target = isPlaceholder ? INSTAGRAM_DM_URL : BOOKING_URL;
  document.querySelectorAll("[data-book]").forEach(function (a) {
    a.href = target;
    a.rel = "noopener";
    if (isPlaceholder) a.setAttribute("data-booking-pending", "");
  });
  if (isPlaceholder) {
    console.warn("[Masculine Path] BOOKING_URL is still a placeholder. Booking buttons point to the Instagram DM until it is set in script.js.");
  }

  /* ---------- Cal.com inline embed, loaded only when the final section is near ---------- */
  const embedEl = document.getElementById("cal-inline");
  if (INLINE_EMBED && calLink && embedEl) {
    const loadCal = function () {
      embedEl.hidden = false;
      /* Official Cal.com embed loader */
      (function (C, A, L) { let p = function (a, ar) { a.q.push(ar); }; let d = C.document; C.Cal = C.Cal || function () { let cal = C.Cal; let ar = arguments; if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; } if (ar[0] === L) { const api = function () { p(api, arguments); }; const namespace = ar[1]; api.q = api.q || []; if (typeof namespace === "string") { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ["initNamespace", namespace]); } else p(cal, ar); return; } p(cal, ar); }; })(window, "https://app.cal.com/embed/embed.js", "init");
      window.Cal("init", "call-with-dragos", { origin: "https://cal.com" });
      /* If the calendar cannot load, hide its empty space. The buttons still open the booking page. */
      document.querySelector('script[src*="cal.com/embed"]').addEventListener("error", function () { embedEl.hidden = true; });
      window.Cal.ns["call-with-dragos"]("inline", {
        elementOrSelector: "#cal-inline",
        calLink: calLink,
        config: { layout: "month_view", theme: "dark" }
      });
      window.Cal.ns["call-with-dragos"]("ui", {
        theme: "dark",
        cssVarsPerTheme: { dark: { "cal-brand": "#d2d2d0" } },
        hideEventTypeDetails: false,
        layout: "month_view"
      });
    };
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(function (entries) {
        if (entries.some(function (e) { return e.isIntersecting; })) { io.disconnect(); loadCal(); }
      }, { rootMargin: "600px 0px" });
      io.observe(document.getElementById("book"));
    } else {
      loadCal();
    }
  }

  /* ---------- Bar with the button: on after the first button, off at the calendar ---------- */
  const bar = document.getElementById("bar");
  const first = document.getElementById("first-cta");
  const book = document.getElementById("book");
  const update = function () {
    const past = first.getBoundingClientRect().bottom < 0;
    const atEnd = book.getBoundingClientRect().top < window.innerHeight * 0.6;
    bar.classList.toggle("on", past && !atEnd);
  };
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  update();
})();

/* =====================================================================
   The page reacts to him: the pen draws when he reaches it, and the
   words that matter light up. Nothing is pinned: the page always moves
   with the scroll.
   ===================================================================== */
(function () {
  "use strict";
  const $ = function (s, r) { return (r || document).querySelector(s); };
  const $$ = function (s, r) { return Array.from((r || document).querySelectorAll(s)); };

  /* ---------- "Is this you?": he taps what is true. Nothing is saved or sent. ---------- */
  const ticks = $$("#ticks button");
  ticks.forEach(function (b) {
    b.addEventListener("click", function () {
      b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"));
      const n = ticks.filter(function (x) { return x.getAttribute("aria-pressed") === "true"; }).length;
      $("#tally-n").textContent = n;
      $("#tally-t").hidden = n === 0;
    });
  });

  if (!document.documentElement.classList.contains("motion")) return;

  /* ---------- The pen: each mark is drawn once, when it is well inside the screen ---------- */
  const pens = $$(".pen:not(.tick), .bone");
  const start = function (p) { p.classList.add("on"); };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); start(e.target); } });
    }, { rootMargin: "0px 0px -18% 0px" });
    /* the handwriting waits for its font, but never longer than a second and a half */
    const font = document.fonts ? document.fonts.load('32px "La Belle Aurore"') : Promise.resolve();
    Promise.race([font, new Promise(function (r) { setTimeout(r, 1500); })]).catch(function () {}).then(function () {
      pens.forEach(function (p) { io.observe(p); });
    });
  } else pens.forEach(start);

  const clamp = function (v) { return Math.min(1, Math.max(0, v)); };
  const ease = function (t) { return t * t * (3 - 2 * t); };

  /* Words that light up one after the other */
  const lights = $$("[data-light]").map(function (p) {
    const words = p.textContent.split(" ");
    p.textContent = "";
    words.forEach(function (w, i) {
      const s = document.createElement("span");
      s.className = "w"; s.textContent = w;
      p.append(s, i < words.length - 1 ? " " : "");
    });
    return p;
  });

  /* One word at a time while a line moves up the screen. The words of his story light up and stay lit. */
  const lit = $$(".lit");
  let queued = false;
  const frame = function () {
    queued = false;
    const vh = innerHeight;
    const near = function (r) { return r.bottom > -vh * 0.5 && r.top < vh * 1.5; };
    const a = lights.map(function (p) { return p.getBoundingClientRect(); });
    const b = lit.map(function (w) { return w.getBoundingClientRect(); });
    lights.forEach(function (p, i) {
      if (!near(a[i])) return;
      const words = p.children, t = clamp((0.86 - a[i].top / vh) / 0.44);
      for (let j = 0; j < words.length; j++) words[j].style.setProperty("--o", (0.2 + 0.8 * clamp((t * (words.length + 3) - j) / 3)).toFixed(3));
    });
    lit.forEach(function (w, i) {
      if (near(b[i])) w.style.setProperty("--lit", ease(clamp((0.74 - b[i].top / vh) / 0.22)).toFixed(3));
    });
  };
  const ask = function () { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  ask();
})();

/* The 12 weeks: the big number is the week he has reached, and the weeks ahead stay grey */
(() => {
  const n = document.getElementById('walk-n');
  if (!n || !document.documentElement.classList.contains('motion')) return;
  const weeks = [...document.querySelectorAll('#walk li')];
  let wait = false;
  const count = () => {
    wait = false;
    const line = innerHeight * .55;
    const at = Math.max(1, weeks.filter((w) => w.getBoundingClientRect().top < line).length);
    if (n.textContent !== String(at)) n.textContent = at;
    weeks.forEach((w, i) => w.classList.toggle('next', i >= at));
  };
  const ask = () => { if (!wait) { wait = true; requestAnimationFrame(count); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  count();
})();

/* The last arrow: from the word "fit." to the top of the button, measured, so it is right at every width */
(() => {
  const svg = document.getElementById('fit-arrow');
  if (!svg) return;
  const book = svg.closest('.book');
  const word = document.createRange();
  word.selectNodeContents(book.querySelector('.a'));
  const draw = () => {
    const o = book.getBoundingClientRect(), w = word.getBoundingClientRect(), b = book.querySelector('.btn').getBoundingClientRect();
    const x0 = w.right - o.left + 18, y0 = w.top + w.height * .5 - o.top;
    const x1 = b.left + b.width / 2 - o.left, y1 = b.top - o.top - 10, dx = x1 - x0, dy = y1 - y0;
    if (dx < 40 || dy < 20) return;
    svg.setAttribute('width', o.width);
    svg.setAttribute('height', Math.round(y1 + 10));
    const [line, tip] = svg.children, p = (...n) => n.map((v) => v.toFixed(1)).join(' ');
    line.setAttribute('d', `M ${p(x0, y0)} C ${p(x0 + dx * .45, y0 - dy * .22)} ${p(x1 - dx * .03, y0 - dy * .1)} ${p(x1, y1)}`);
    tip.setAttribute('d', `M ${p(x1 - 15, y1 - 15)} L ${p(x1, y1)} L ${p(x1 + 12, y1 - 18)}`);
  };
  draw();
  new ResizeObserver(draw).observe(book);
  document.fonts.ready.then(draw);
})();
