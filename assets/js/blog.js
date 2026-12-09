/* Andrea Albano · Blog: menu, filtri e barra di lettura. */
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Lingua. I post restano in italiano (lang="it"); in inglese si traducono solo i testi fissi:
     menu, piè di pagina, pulsanti, etichette. La scelta vale in tutto il sito (localStorage). */
  const EN = {
    "skip": "Skip to content", "brand": "Andrea Albano, go to the home page", "nav": "Main navigation",
    "nav.roles": "What I do", "nav.works": "Work", "nav.path": "Journey", "nav.setup": "Setup",
    "nav.photo": "Photos", "nav.blog": "Blog", "nav.contact": "Get in touch",
    "footer.rights": 'Photos, videos and texts are mine. All rights reserved: to use them, <a href="__HOME__#contatti">get in touch</a>.',
    "footer.top": "Back to top ↑",
    "lb": "Full-screen photo", "close": "Close", "prev": "Previous photo", "next": "Next photo",
    "back": "All posts", "s.date": "Date", "s.topic": "Topic", "s.place": "Place", "s.coords": "Coordinates",
    "s.gear": "Shot on", "s.read": "Reading", "cta": "Let's work together", "more": "More posts", "city": "Milan", "morenav": "Other pages",
    "blog.lead": "My Japan diary and travel stories, with photos and footage I shot myself.",
    "filters": "Filter posts", "all": "All", "cat.viaggi": "Travel", "cat.video": "Video editing", "cat.social": "Social media",
    "empty": "No posts in this category yet.", "rss": "Follow the blog via RSS",
    "foto.lead": "Travel, animals and natural light. Tap a photo to see it full screen.",
    "foto.rights": '© Andrea Albano. All photos are mine: to use them, <a href="__HOME__#contatti">ask me</a>.',
    "foto.set": "Nara Park", "foto.when": "Japan, December 2026",
    "menu": "Open the menu", "menuClose": "Close the menu",
    "nf.home": "Back to home", "nf.blog": "Read the blog", "nf.photo": "See the photos",
    "zoom": "Open the photo full screen", "pause": "Pause the video", "play": "Play the video"
  };
  const IT = { "menu": "Apri il menu", "menuClose": "Chiudi il menu", "zoom": "Apri la foto a schermo intero", "pause": "Metti in pausa il video", "play": "Riproduci il video" };
  let lang = "it";
  try {
    const q = new URLSearchParams(location.search).get("lang");
    if (q === "en" || q === "it") localStorage.setItem("lang", q);
    lang = localStorage.getItem("lang") === "en" ? "en" : "it";
  } catch (_) {}
  const home = ($(".brand")?.getAttribute("href") || "/");
  const T = k => (lang === "en" ? EN[k] : IT[k]) || k;
  const orig = new Map();
  $$("[data-t]").forEach(el => orig.set(el, ["t", el.textContent]));
  $$("[data-t-html]").forEach(el => orig.set(el, ["h", el.innerHTML]));
  $$("[data-t-aria]").forEach(el => orig.set(el, ["a", el.getAttribute("aria-label")]));
  const main = $("#main"), langBtn = $("#lang"), enNote = $("#enNote");
  const langHooks = [];
  function applyLang() {
    const en = lang === "en";
    document.documentElement.lang = lang;
    // il contenuto resta italiano: lo dice agli screen reader, che altrimenti lo leggerebbero in inglese
    if (main) en ? main.setAttribute("lang", "it") : main.removeAttribute("lang");
    orig.forEach(([kind, it], el) => {
      const key = el.dataset.t || el.dataset.tHtml || el.dataset.tAria;
      const tr = en && EN[key] ? EN[key].replace("__HOME__", home) : null;
      if (kind === "t") el.textContent = tr ?? it;
      else if (kind === "h") el.innerHTML = tr ?? it;
      else el.setAttribute("aria-label", tr ?? it);
      if (kind !== "a" && main && main.contains(el)) en && tr ? el.setAttribute("lang", "en") : el.removeAttribute("lang");
    });
    if (enNote) enNote.hidden = !en;
    if (langBtn) {
      langBtn.textContent = en ? "IT" : "EN";
      langBtn.setAttribute("aria-label", en ? "IT, passa all'italiano" : "EN, switch to English");
      langBtn.lang = en ? "it" : "en";
    }
    langHooks.forEach(f => f());
  }
  if (langBtn) langBtn.addEventListener("click", () => {
    lang = lang === "en" ? "it" : "en";
    try { localStorage.setItem("lang", lang); } catch (_) {}
    applyLang();
  });

  /* Menu su telefono: aperto, il resto della pagina è inerte e il focus va alla prima voce;
     chiuso, il focus torna al pulsante. Esc chiude solo se il menu è aperto. */
  const burger = $("#burger"), nav = $("#nav");
  const menuOpen = () => burger.getAttribute("aria-expanded") === "true";
  const setMenu = (open, keepFocus) => {
    if (open === menuOpen()) return;
    const hadFocus = nav.contains(document.activeElement);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", T(open ? "menuClose" : "menu"));
    nav.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
    document.body.classList.toggle("menu-open", open);
    $$("#main, .footer").forEach(el => { el.inert = open; });
    if (open) requestAnimationFrame(() => $("a", nav).focus({ preventScroll: true }));
    else if (hadFocus && !keepFocus) burger.focus({ preventScroll: true });
  };
  burger.addEventListener("click", () => setMenu(!menuOpen()));
  $$("a", nav).forEach(a => a.addEventListener("click", () => setMenu(false, true)));
  addEventListener("keydown", e => { if (e.key === "Escape" && menuOpen()) setMenu(false); });
  matchMedia("(min-width: 861px)").addEventListener("change", m => { if (m.matches) setMenu(false); });
  langHooks.push(() => burger.setAttribute("aria-label", T(menuOpen() ? "menuClose" : "menu")));

  /* Filtri per categoria */
  const filters = $("#blogFilters");
  if (filters) {
    const cards = $$("#cards .card"), empty = $("#cardsEmpty");
    filters.addEventListener("click", e => {
      const b = e.target.closest("button[data-cat]"); if (!b) return;
      $$("button", filters).forEach(x => { const on = x === b; x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", String(on)); });
      const apply = () => {
        let shown = 0;
        cards.forEach(c => { const ok = b.dataset.cat === "all" || c.dataset.cat === b.dataset.cat; c.classList.toggle("is-hidden", !ok); shown += ok; });
        empty.hidden = shown > 0;
      };
      if (document.startViewTransition && !reduced) {
        cards.forEach((c, i) => { c.style.viewTransitionName = `card-${i}`; });
        document.startViewTransition(apply).finished.finally(() => cards.forEach(c => { c.style.viewTransitionName = ""; }));
      } else apply();
    });
  }

  /* Sopra la copertina il menu è trasparente; scorrendo diventa pieno */
  const topbar = $("#topbar");
  if (document.body.classList.contains("has-hero")) {
    const onScroll = () => topbar.classList.toggle("is-solid", scrollY > innerHeight * .55);
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }

  /* Gallerie: ogni foto dice il suo formato, così le righe si compongono da sole */
  $$(".gallery__item img").forEach(img => {
    const set = () => { if (img.naturalWidth) img.parentElement.style.setProperty("--r", (img.naturalWidth / img.naturalHeight).toFixed(4)); };
    img.complete ? set() : img.addEventListener("load", set, { once: true });
  });

  /* Clip video: si ripetono da sole, ma c'è sempre un pulsante per fermarle (WCAG 2.2.2).
     Fuori dallo schermo si fermano; con "riduci movimento" non partono e compaiono i comandi. */
  const clips = $$(".loopvid video");
  if (reduced) {
    clips.forEach(v => { v.removeAttribute("autoplay"); v.pause(); v.controls = true; });
  } else if (clips.length) {
    const io = new IntersectionObserver(es => es.forEach(en => {
      const v = en.target;
      if (v.dataset.userPaused) return;
      en.isIntersecting ? v.play().catch(() => {}) : v.pause();
    }), { threshold: .15 });
    clips.forEach(v => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "loopvid__toggle";
      const sync = () => {
        const paused = !!v.dataset.userPaused;
        b.setAttribute("aria-label", T(paused ? "play" : "pause"));
        b.setAttribute("aria-pressed", String(paused));
        b.innerHTML = paused ? '<span aria-hidden="true">▶</span>' : '<span aria-hidden="true">❚❚</span>';
      };
      b.addEventListener("click", () => {
        if (v.dataset.userPaused) { delete v.dataset.userPaused; v.play().catch(() => {}); }
        else { v.dataset.userPaused = "1"; v.pause(); }
        sync();
      });
      sync(); langHooks.push(sync);
      v.after(b);
      io.observe(v);
    });
  }

  /* Visore a schermo intero: tutte le foto del post, con frecce, tastiera e swipe */
  const lb = $("#lb");
  const shots = [];
  $$("[data-zoom] img, .gallery__item img, .prose p > img").forEach(img => {
    const fig = img.closest("figure");
    const cap = fig && !fig.classList.contains("gallery") ? $(".photo__cap", fig)?.textContent : "";
    const link = img.closest("a.gallery__item");
    // nel visore va sempre la foto intera, non la miniatura scelta dal srcset
    shots.push({ src: link ? link.href : (img.dataset.full || img.currentSrc || img.src), img, alt: img.alt, cap: cap || "" });
    const i = shots.length - 1;
    const open = e => { e.preventDefault(); show(i); };
    (link || img).addEventListener("click", open);
    if (!link) {
      img.tabIndex = 0; img.setAttribute("role", "button");
      const label = () => img.setAttribute("aria-label", (img.alt ? img.alt + ". " : "") + T("zoom"));
      label(); langHooks.push(label);
      img.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") open(e); });
    }
  });
  // la miniatura già scaricata nella pagina, se c'è: si mostra subito mentre arriva la foto intera
  const thumbOf = s => (s.img.complete && s.img.naturalWidth && s.img.currentSrc) ? s.img.currentSrc : "";
  let cur = 0, opener = null;
  const lbImg = $("#lbImg"), lbCap = $("#lbCap"), lbCount = $("#lbCount");
  const PLACEHOLDER = "data:image/gif;base64,R0lGODlhAQABAAAAACw=";
  let waitT = 0;
  function show(i) {
    if (!lb || !shots.length) return;
    cur = (i + shots.length) % shots.length;
    const s = shots[cur], k = cur, thumb = thumbOf(s);
    clearTimeout(waitT); lb.classList.remove("is-waiting");
    lbImg.classList.toggle("is-loading", !thumb);
    lbImg.onload = null;
    lbImg.src = thumb || s.src; lbImg.alt = s.alt;
    if (!thumb || thumb !== s.src) {
      // niente miniatura: dopo 300 ms compare il puntino di attesa
      if (!thumb) waitT = setTimeout(() => lb.classList.add("is-waiting"), 300);
      ready(s.src).then(() => {
        clearTimeout(waitT); lb.classList.remove("is-waiting");
        if (cur === k && lb.open) { lbImg.src = s.src; lbImg.classList.remove("is-loading"); }
      });
    }
    lbCap.textContent = s.cap;
    lbCount.textContent = `${cur + 1} / ${shots.length}`;
    lb.classList.toggle("is-single", shots.length < 2);
    if (!lb.open) {
      opener = document.activeElement; lb.showModal();
      // la pagina sotto resta ferma (swipe verticali, rotellina, spazio) e Indietro chiude il visore
      document.documentElement.classList.add("lb-open");
      if (!(history.state && history.state.lb)) { try { history.pushState({ lb: 1 }, ""); } catch (_) {} }
    }
    // si precaricano entrambe le vicine, così avanti e indietro sono pronte
    if (shots.length > 1) [cur + 1, cur - 1].forEach(k => { new Image().src = shots[(k + shots.length) % shots.length].src; });
  }
  // la foto si scarica e si decodifica prima di entrare: mai la foto vecchia con il numero nuovo
  function ready(src) { const im = new Image(); im.src = src; return (im.decode ? im.decode() : Promise.resolve()).catch(() => {}); }
  if (lb) {
    const lbSpin = document.createElement("span");
    lbSpin.className = "lb__spin"; lbSpin.setAttribute("aria-hidden", "true");
    lbImg.after(lbSpin);
    const clearDrag = () => { lbImg.style.translate = ""; lbImg.style.opacity = ""; lbImg.style.transition = ""; };
    // cambio foto: quella vecchia esce dal lato verso cui si va, la nuova entra dall'altro
    // tocchi rapidi mentre una foto sta cambiando: non si perdono, si mettono in coda
    let busy = false, queued = 0;
    const after = () => { busy = false; if (queued && lb.open) { const d = Math.sign(queued); queued -= d; step(d); } else queued = 0; };
    const step = async (dir, fromX = 0) => {
      if (shots.length < 2) return;
      if (busy) { queued += dir; return; }
      if (reduced || !lbImg.animate) { clearDrag(); show(cur + dir); return; }
      busy = true;
      const next = (cur + dir + shots.length) % shots.length;
      const loaded = ready(thumbOf(shots[next]) || shots[next].src);
      const out = lbImg.animate(
        [{ translate: `${fromX}px 0`, opacity: lbImg.style.opacity || 1 }, { translate: `${fromX - dir * 60}px 0`, opacity: 0 }],
        { duration: 140, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" });
      await out.finished.catch(() => {});
      clearDrag();
      lbImg.style.opacity = "0";
      out.cancel();
      // su rete lenta, dopo 300 ms compare un puntino che lampeggia
      const spinT = setTimeout(() => lb.classList.add("is-waiting"), 300);
      await Promise.race([loaded, new Promise(r => setTimeout(r, 4000))]);
      clearTimeout(spinT); lb.classList.remove("is-waiting");
      if (!lb.open) { lbImg.style.opacity = ""; busy = false; queued = 0; return; }
      show(next);
      lbImg.style.opacity = "";
      await lbImg.animate([{ translate: `${dir * 60}px 0`, opacity: 0 }, { translate: "0 0", opacity: 1 }],
        { duration: queued ? 140 : 240, easing: "cubic-bezier(.16,1,.3,1)" }).finished.catch(() => {});
      after();
    };
    $("#lbClose").addEventListener("click", () => lb.close());
    $("#lbPrev").addEventListener("click", () => step(-1));
    $("#lbNext").addEventListener("click", () => step(1));
    lb.addEventListener("click", e => { if (e.target === lb || e.target.classList.contains("lb__fig")) lb.close(); });
    // la foto resta durante la dissolvenza di chiusura; si toglie solo dopo
    lb.addEventListener("close", () => {
      document.documentElement.classList.remove("lb-open");
      if (history.state && history.state.lb) history.back();
      opener?.focus?.();
      queued = 0; clearTimeout(waitT); lb.classList.remove("is-waiting");
      setTimeout(() => { if (!lb.open) lbImg.src = PLACEHOLDER; }, 220);
    });
    addEventListener("popstate", () => { if (lb.open && !(history.state && history.state.lb)) lb.close(); });
    lb.addEventListener("keydown", e => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    });
    // swipe: la foto segue il dito e sfuma; lasciata a metà torna al suo posto.
    // Conta la velocità degli ultimi 100 ms, non la media dall'inizio del gesto.
    // Con "riduci movimento" la foto non si sposta: conta solo il gesto.
    let x0 = null, dx = 0, hist = [];
    lb.addEventListener("pointerdown", e => {
      if (e.target !== lbImg || shots.length < 2 || busy) return;
      e.preventDefault();
      x0 = e.clientX; dx = 0; hist = [[performance.now(), e.clientX]];
      lbImg.style.transition = "none"; // durante il trascinamento la sfumatura segue il dito, senza ritardo
      lbImg.setPointerCapture(e.pointerId);
    });
    lb.addEventListener("pointermove", e => {
      if (x0 === null) return;
      dx = e.clientX - x0;
      hist.push([performance.now(), e.clientX]);
      while (hist.length > 2 && hist[hist.length - 1][0] - hist[0][0] > 100) hist.shift();
      if (reduced) return;
      lbImg.style.translate = `${dx}px 0`;
      lbImg.style.opacity = String(Math.max(.2, 1 - Math.abs(dx) / 500));
    });
    const release = () => {
      if (x0 === null) return;
      x0 = null;
      const [t1, xa] = hist[0], [t2, xb] = hist[hist.length - 1];
      const v = (xb - xa) / Math.max(16, t2 - t1);
      if (Math.abs(dx) > 50 || (Math.abs(v) > .4 && Math.abs(dx) > 10)) { step(dx < 0 ? 1 : -1, reduced ? 0 : dx); return; }
      if (dx && lbImg.animate && !reduced) {
        lbImg.animate([{ translate: `${dx}px 0`, opacity: lbImg.style.opacity }, { translate: "0 0", opacity: 1 }],
          { duration: 200, easing: "cubic-bezier(.16,1,.3,1)" });
      }
      clearDrag();
    };
    lb.addEventListener("pointerup", release); lb.addEventListener("pointercancel", release);
  }

  applyLang();

  /* Lettura come timeline: la barra sotto il menu avanza e il timecode conta i minuti */
  const scrub = $("#scrub"), tc = $("#readTc"), prose = $(".prose");
  if (scrub && prose) {
    const words = prose.textContent.trim().split(/\s+/).length;
    const total = Math.max(1, Math.floor(words / 200)) * 60;
    const pad = n => String(n).padStart(2, "0");
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = prose.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / r.height));
      scrub.parentElement.style.setProperty("--p", p.toFixed(4));
      const s = Math.round(p * total);
      if (tc) tc.textContent = `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
    };
    addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    addEventListener("resize", update); update();
  }
})();

/* Protezione delle immagini: niente menu del tasto destro né trascinamento su foto e video.
   Non è una cassaforte (uno screenshot resta possibile), ma scoraggia il "salva con nome". */
(function () {
  function media(e) { return e.target && e.target.closest && e.target.closest('img, video, picture, figure, .lb'); }
  document.addEventListener('contextmenu', function (e) { if (media(e)) e.preventDefault(); });
  document.addEventListener('dragstart', function (e) { if (media(e)) e.preventDefault(); });
})();
