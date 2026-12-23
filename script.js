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
   The page reacts to him. Thin = the nice guy. Heavy = the man.
   Nothing is pinned: the page always moves with the scroll. Each value
   glides to its goal, so a mouse wheel looks as smooth as a finger.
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

  const clamp = function (v) { return Math.min(1, Math.max(0, v)); };
  const ease = function (t) { return t * t * (3 - 2 * t); };
  let vh = innerHeight, items = [], heroReady = false;

  /* How far an element has come: 0 when its top is at "from" of the screen, 1 when it is at "to" */
  const passed = function (el, from, to) {
    return ease(clamp((from - el.getBoundingClientRect().top / vh) / (from - to)));
  };

  /* A title line between thin (0) and its final weight (1) */
  const morph = function (el, weight) {
    const x = parseFloat(getComputedStyle(el).getPropertyValue("--x")) || 100;
    const draw = function (t) {
      if (t > 0.998) { el.style.fontWeight = el.style.fontStretch = ""; el.style.removeProperty("--glow"); return; }
      el.style.fontWeight = (200 + (weight - 200) * t).toFixed(1);
      el.style.fontStretch = (62 + (x - 62) * t).toFixed(2) + "%";
      el.style.setProperty("--glow", (0.26 * t).toFixed(3));
    };
    draw.heavy = true;
    return draw;
  };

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

  const hero = $(".hero"), photo = $(".story__photo"), crack = $(".crack"), book = $(".book"), barName = $(".bar .wordmark");
  const turnAt = $(".story__body em").parentElement;

  const setup = function () {
    vh = innerHeight;
    const phone = innerWidth < 700;
    const shown = function (root) {
      return $$(".l", root).flatMap(function (l) { return phone && l.classList.contains("has-m") ? $$(".m", l) : [l]; });
    };
    $$(".l, .m").forEach(function (l) { l.style.fontWeight = l.style.fontStretch = ""; });
    items = [];
    const add = function (el, goal, draw) { items.push({ el: el, goal: goal, draw: draw, now: null, wait: 0 }); };

    /* First screen: solid when he arrives, the nice guy again when he scrolls on */
    shown(hero).forEach(function (l) {
      add(hero, function () { return heroReady ? 1 - ease(clamp((scrollY / hero.offsetHeight - 0.12) / 0.75)) : 1; }, morph(l, 900));
    });
    lights.forEach(function (p) {
      const words = Array.from(p.children);
      add(p, function () { return clamp((0.86 - p.getBoundingClientRect().top / vh) / 0.44); }, function (t) {
        words.forEach(function (w, i) { w.style.setProperty("--o", (0.2 + 0.8 * clamp((t * (words.length + 3) - i) / 3)).toFixed(3)); });
      });
    });
    /* The voice in his head gets louder */
    shown($("#voice")).forEach(function (l) { add(l, function () { return passed(l, 0.95, 0.45); }, morph(l, 900)); });
    /* His story: the words that carry it light up when he reaches them, and stay lit */
    $$(".lit").forEach(function (w) {
      add(w, function () { return passed(w, 0.74, 0.52); }, function (t) { w.style.setProperty("--lit", t.toFixed(3)); });
    });
    /* He gives himself away: each line loses its weight */
    shown($(".given")).forEach(function (l) { add(l, function () { return 1 - passed(l, 0.55, 0.12); }, morph(l, 800)); });
    /* From nice guy to calm strength */
    const work = $("#work-title");
    shown(work).filter(function (l) { return !l.classList.contains("thin"); }).forEach(function (l) {
      add(l, function () { return passed(l, 0.95, 0.42); }, morph(l, 900));
    });
    add(work, function () { return passed(work, 0.7, 0.25); }, function (t) { $$(".thin", work).forEach(function (l) { l.style.opacity = (1 - 0.55 * t).toFixed(3); }); });
    /* Last title */
    shown(book).forEach(function (l) { add(l, function () { return passed(l, 1, 0.5); }, morph(l, 900)); });
    /* The bone grows together */
    add(crack, function () { return passed(crack, 0.7, 0.32); }, function (t) {
      crack.style.setProperty("--open", (1 - t).toFixed(4));
      crack.classList.toggle("whole", t > 0.996);
    });
    /* His color comes back when the story turns */
    add(photo.closest(".story"), function () { return innerWidth >= 900 ? passed(turnAt, 0.8, 0.1) : passed(photo, 0.8, 0.2); }, function (t) {
      photo.style.filter = "saturate(" + (0.75 * t).toFixed(3) + ") contrast(1.05) brightness(" + (0.68 + 0.32 * t).toFixed(3) + ")";
    });
    /* The name in the bar grows along the whole path */
    add(null, function () { return clamp(scrollY / Math.max(1, book.offsetTop - vh)); }, function (t) {
      barName.style.fontWeight = (200 + 650 * t).toFixed(0);
      barName.style.fontStretch = (62 + 63 * t).toFixed(1) + "%";
    });
    last = 0; ask();
  };

  let queued = false, last = 0, budget = 12;
  const frame = function (time) {
    queued = false;
    const dt = Math.min(64, last ? time - last : 16);
    budget = dt > 24 ? Math.max(2, budget / 2) : Math.min(12, budget + 0.05);
    let moving = false;
    /* first read every goal, then write, so the browser measures the page only once */
    const goals = items.map(function (o) {
      if (o.el && o.now !== null) {
        const r = o.el.getBoundingClientRect();
        if (r.bottom < -vh * 0.5 || r.top > vh * 1.5) return null;
      }
      return o.goal();
    });
    /* A growing line is slow to draw. A fast device draws all of them in every frame.
       A slow one draws fewer, and the line that waited longest goes first. */
    const waiting = items.filter(function (o, i) { return o.draw.heavy && o.now !== null && goals[i] !== null && goals[i] !== o.now; });
    waiting.sort(function (a, b) { return b.wait - a.wait; });
    const later = waiting.slice(Math.floor(budget));
    items.forEach(function (o, i) {
      const g = goals[i];
      if (g === null || g === o.now) { o.wait = 0; return; }
      if (later.indexOf(o) >= 0) { o.wait += dt; moving = true; return; }
      const k = 1 - Math.exp(-(dt + o.wait) / 110);
      o.wait = 0;
      let v = o.now === null ? g : o.now + (g - o.now) * k;
      if (Math.abs(g - v) < 0.0015) v = g; else moving = true;
      o.now = v; o.draw(v);
    });
    last = moving ? time : 0;
    if (moving) ask();
  };
  const ask = function () { if (!queued) { queued = true; requestAnimationFrame(frame); } };

  let width = innerWidth;
  addEventListener("scroll", ask, { passive: true });
  /* Phones change the height when the address bar hides: keep the first height, so nothing jumps */
  addEventListener("resize", function () { if (innerWidth !== width) { width = innerWidth; setup(); } });
  const opening = hero.getAnimations ? hero.getAnimations({ subtree: true }) : [];
  Promise.all(opening.map(function (a) { return a.finished; })).catch(function () {}).then(function () { heroReady = true; ask(); });
  setup();
})();
