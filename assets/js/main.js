/* =========================================================
   Andrea Albano · Portfolio
   Tutta l'interattività del sito. Nessuna libreria esterna,
   a parte EmailJS per il modulo contatti.
   ========================================================= */
(() => {
  "use strict";

  const D = window.SITE_DATA;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const isTyping = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "");
  // valori dentro attributi HTML: un titolo con le virgolette non rompe il markup
  const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  /* ---------- Lingua ---------- */
  let lang = "it";
  try {
    const q = new URLSearchParams(location.search).get("lang");
    if (q === "en" || q === "it") localStorage.setItem("lang", q);
    lang = q === "en" || q === "it" ? q : (localStorage.getItem("lang") === "en" ? "en" : "it");
  } catch (_) {}

  const itDom = new Map();
  $$("[data-i18n]").forEach(el => itDom.set(el, el.textContent));
  $$("[data-i18n-html]").forEach(el => itDom.set(el, el.innerHTML));
  const itAria = new Map();
  $$("[data-i18n-aria]").forEach(el => itAria.set(el, el.getAttribute("aria-label")));

  const t = (key) => lang === "en"
    ? (window.I18N_EN[key] ?? window.I18N_IT_JS[key] ?? key)
    : (window.I18N_IT_JS[key] ?? key);
  const tx = (obj) => (obj && typeof obj === "object") ? (obj[lang] ?? obj.it) : obj;

  function applyLang() {
    document.documentElement.lang = lang;
    $$("[data-i18n]").forEach(el => {
      el.textContent = lang === "en" ? (window.I18N_EN[el.dataset.i18n] ?? itDom.get(el)) : itDom.get(el);
    });
    $$("[data-i18n-html]").forEach(el => {
      el.innerHTML = lang === "en" ? (window.I18N_EN[el.dataset.i18nHtml] ?? itDom.get(el)) : itDom.get(el);
    });
    $$("[data-i18n-aria]").forEach(el => {
      el.setAttribute("aria-label", lang === "en" ? (window.I18N_EN[el.dataset.i18nAria] ?? itAria.get(el)) : itAria.get(el));
    });
    const btn = $("#lang");
    btn.textContent = lang === "en" ? "IT" : "EN";
    // il nome comincia con il testo visibile (WCAG 2.5.3); la parola è nella lingua di destinazione
    btn.setAttribute("aria-label", lang === "en" ? "IT, passa all'italiano" : "EN, switch to English");
    btn.lang = lang === "en" ? "it" : "en";
    if (burger) burger.setAttribute("aria-label", t(menuOpen() ? "aria.menuClose" : "aria.menu"));
    playBtn.setAttribute("aria-label", playing ? t("aria.pause") : "Play");
    // i testi cambiano, ma niente animazioni di entrata: carte e nodi restano dove sono
    if (!finePointer) { const ps = $('[data-i18n="path.sub"]'); if (ps) ps.textContent = t("path.subTouch"); }
    renderFilters(); renderWorks(); renderTimelineLabels(); updateViewer(true); renderChain(false);
  }
  $("#lang").addEventListener("click", () => {
    lang = lang === "en" ? "it" : "en";
    try { localStorage.setItem("lang", lang); } catch (_) {}
    // se l'indirizzo ha ?lang=, va aggiornato: altrimenti ricaricando tornerebbe la lingua di prima
    try {
      const u = new URL(location.href);
      if (u.searchParams.has("lang")) { u.searchParams.set("lang", lang); history.replaceState(null, "", u); }
    } catch (_) {}
    // dissolvenza breve di tutta la pagina invece del taglio secco del testo
    if (document.startViewTransition && !reduced) {
      document.documentElement.classList.add("vt-lang");
      const vt = document.startViewTransition(applyLang);
      vt.finished.finally(() => document.documentElement.classList.remove("vt-lang"));
    } else applyLang();
  });

  /* ---------- Barra superiore e menu ---------- */
  const topbar = $("#topbar");
  const onScroll = () => topbar.classList.toggle("is-solid", scrollY > 30);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // Menu del telefono: aperto, il resto della pagina è inerte e il focus va alla prima voce;
  // chiuso, il focus torna al pulsante. Esc chiude solo se il menu è aperto.
  const burger = $("#burger"), nav = $("#nav");
  const menuOpen = () => burger.getAttribute("aria-expanded") === "true";
  const setMenu = (open) => {
    if (open === menuOpen()) return;
    const hadFocus = nav.contains(document.activeElement);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", t(open ? "aria.menuClose" : "aria.menu"));
    nav.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
    $$("#main, .footer").forEach(el => { el.inert = open; });
    if (open) requestAnimationFrame(() => $("a", nav).focus({ preventScroll: true }));
    else if (hadFocus) burger.focus({ preventScroll: true });
  };
  burger.addEventListener("click", () => setMenu(!menuOpen()));
  $$("a", nav).forEach(a => a.addEventListener("click", () => {
    // il link va seguito: si chiude senza riportare il focus sul pulsante
    burger.setAttribute("aria-expanded", "false"); nav.classList.remove("is-open");
    burger.setAttribute("aria-label", t("aria.menu"));
    document.body.style.overflow = ""; $$("#main, .footer").forEach(el => { el.inert = false; });
  }));
  addEventListener("keydown", e => { if (e.key === "Escape" && menuOpen()) setMenu(false); });
  matchMedia("(min-width: 861px)").addEventListener("change", m => { if (m.matches) setMenu(false); });

  // la voce del menu della sezione che si sta guardando resta evidenziata
  const navLinks = $$(".nav a:not(.nav__cta)");
  const spyKey = (a) => a.dataset.spy || (a.getAttribute("href").startsWith("#") ? a.getAttribute("href").slice(1) : "");
  const spy = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      navLinks.forEach(a => {
        const on = spyKey(a) === en.target.id;
        a.classList.toggle("is-active", on);
        on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach(s => spy.observe(s));

  /* ---------- Timecode REC ---------- */
  // 25 fotogrammi al secondo: un aggiornamento ogni 40 ms basta. Fermo se la pagina
  // è nascosta; con "riduci movimento" resta un valore fisso.
  const tc = $("#tc"), t0 = performance.now();
  const pad = n => String(n).padStart(2, "0");
  const tick = () => {
    const ms = performance.now() - t0;
    const f = Math.floor(ms / 40) % 25, s = Math.floor(ms / 1000);
    tc.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(f)}`;
  };
  let tcTimer = 0;
  const tcRun = (on) => { clearInterval(tcTimer); tcTimer = on ? setInterval(tick, 40) : 0; };
  if (!reduced) {
    tcRun(!document.hidden);
    document.addEventListener("visibilitychange", () => tcRun(!document.hidden));
  } else {
    // niente fotogrammi che corrono: solo ore, minuti e secondi, una volta al secondo
    const tickS = () => { const s = Math.floor((performance.now() - t0) / 1000); tc.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`; };
    tickS(); setInterval(tickS, 1000);
  }

  // le animazioni in loop (striscia, cavi del setup, ON AIR) si fermano fuori schermo
  const loopIO = new IntersectionObserver(entries => {
    entries.forEach(en => en.target.classList.toggle("is-paused", !en.isIntersecting));
  });
  const watchLoops = () => { loopIO.disconnect(); $$(".ticker, .chain, .art--live, .art--brand").forEach(el => loopIO.observe(el)); };

  /* ---------- Color grading prima/dopo ---------- */
  const LOOKS = {
    duotone: { name: "DUOTONE", filter: "grayscale(1) contrast(1.15) brightness(1.05)", tint: "#ff5a36", blend: "multiply" },
    noir: { name: "NOIR", filter: "grayscale(1) contrast(1.45) brightness(.92)", tint: "radial-gradient(circle at 55% 40%, transparent 30%, #000 95%)", blend: "normal" },
    teal: { name: "TEAL & ORANGE", filter: "saturate(1.35) contrast(1.12)", tint: "linear-gradient(160deg, #0a8a9e 0%, transparent 45%, #ff7a2e 100%)", blend: "soft-light" },
    tokyo: { name: "TOKYO NIGHT", filter: "saturate(1.4) contrast(1.15) brightness(.85) hue-rotate(-12deg)", tint: "linear-gradient(200deg, #ff2e88 0%, #3a1c8f 55%, #00d1ff 100%)", blend: "color" }
  };
  const gStage = $("#gradeStage"), gHandle = $("#gradeHandle"), gAmount = $("#gradeAmount"), gHint = $("#gradeHint");
  let split = 50, gTouched = false;
  const setSplit = (v) => {
    split = clamp(v, 0, 100);
    gStage.style.setProperty("--split", split + "%");
    gHandle.setAttribute("aria-valuenow", Math.round(split));
  };
  const hideHint = () => { if (!gTouched) { gTouched = true; gHint.classList.add("is-gone"); } };
  const setLook = (key) => {
    const L = LOOKS[key];
    gStage.style.setProperty("--g-filter", L.filter);
    gStage.style.setProperty("--g-tint", L.tint);
    gStage.style.setProperty("--g-blend", L.blend);
    $("#gradeName").textContent = L.name;
    $$(".grade__looks button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.look === key)));
  };
  $$(".grade__looks button").forEach(b => b.addEventListener("click", () => { setLook(b.dataset.look); hideHint(); }));
  const setAmount = () => gStage.style.setProperty("--g-amount", gAmount.value / 100);
  gAmount.addEventListener("input", () => { setAmount(); hideHint(); });

  const splitFromEvent = (e) => {
    const r = gStage.getBoundingClientRect();
    return ((e.clientX - r.left) / r.width) * 100;
  };
  let gDrag = false;
  gHandle.addEventListener("pointerdown", e => { gDrag = true; gHandle.setPointerCapture(e.pointerId); gHandle.classList.add("is-drag"); hideHint(); });
  gHandle.addEventListener("pointermove", e => { if (gDrag) setSplit(splitFromEvent(e)); });
  const endG = () => { gDrag = false; gHandle.classList.remove("is-drag"); };
  gHandle.addEventListener("pointerup", endG);
  gHandle.addEventListener("pointercancel", endG);
  gStage.addEventListener("click", e => { if (e.target === gHandle || gHandle.contains(e.target)) return; setSplit(splitFromEvent(e)); hideHint(); });
  gHandle.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") { setSplit(split - 5); hideHint(); e.preventDefault(); }
    if (e.key === "ArrowRight") { setSplit(split + 5); hideHint(); e.preventDefault(); }
    if (e.key === "Home") { setSplit(0); hideHint(); e.preventDefault(); }
    if (e.key === "End") { setSplit(100); hideHint(); e.preventDefault(); }
  });
  setLook("duotone"); setAmount(); setSplit(50);

  // piccola dimostrazione automatica all'apertura
  if (!reduced) {
    // come una mano: va, si ferma un attimo agli estremi, torna
    const demo = [[0, 50], [650, 24], [900, 24], [1650, 76], [1900, 76], [2500, 50]];
    const t1 = performance.now() + 1100; // subito dopo l'entrata dell'hero
    const run = (now) => {
      if (gTouched) return;
      const el = now - t1;
      if (el < 0) return requestAnimationFrame(run);
      for (let i = 0; i < demo.length - 1; i++) {
        const [ta, va] = demo[i], [tb, vb] = demo[i + 1];
        if (el >= ta && el <= tb) {
          const p = (el - ta) / (tb - ta), e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
          setSplit(va + (vb - va) * e); return requestAnimationFrame(run);
        }
      }
      setSplit(50);
    };
    requestAnimationFrame(run);
  }

  /* ---------- Comparsa allo scroll e contatori ---------- */
  const countUp = (el) => {
    const target = +el.dataset.count, dur = 1100, s = performance.now();
    const f = (n) => { const p = clamp((n - s) / dur, 0, 1); el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); };
    reduced ? (el.textContent = target) : requestAnimationFrame(f);
  };
  // nell'HTML c'è già il numero finale (per chi legge senza JS o con lo screen reader):
  // il conteggio è solo un'animazione, quindi il numero animato è nascosto ai lettori di schermo
  if (!reduced) $$("[data-count]").forEach(el => {
    const sr = document.createElement("span");
    sr.className = "sr-only"; sr.textContent = el.dataset.count;
    el.before(sr); el.setAttribute("aria-hidden", "true"); el.textContent = "0";
  });
  const rev = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add("is-in");
      $$("[data-count]", en.target).forEach(countUp);
      rev.unobserve(en.target);
    });
  }, { rootMargin: "0px 0px -10% 0px" });
  // entrata a cascata: i blocchi .reveal fratelli partono a 70 ms l'uno dall'altro (max 4)
  const revGroups = new Map();
  $$(".reveal").forEach(el => {
    const k = el.parentElement, n = revGroups.get(k) || 0;
    el.style.setProperty("--i", n % 4);
    revGroups.set(k, n + 1);
    rev.observe(el);
  });

  /* ---------- Ruoli ---------- */
  const roles = $$(".role");
  const wide = matchMedia("(min-width: 1000px)");
  // Desktop: larghezza e posizione di ogni carta scritte nello stesso fotogramma (translate + width),
  // così le carte non si sovrappongono e non ci sono layout shift. Un secondo hover a metà corsa
  // riparte dalla posizione corrente.
  const rolesBox = $("#roles"), GAP = 14, DUR = 450;
  const easeIO = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; // circa --ease-inout
  let rolesRaf = 0, rolesNow = null;
  function layoutRoles(animate = true) {
    cancelAnimationFrame(rolesRaf);
    if (!wide.matches) {
      roles.forEach(r => { r.style.removeProperty("--w"); r.style.removeProperty("--x"); });
      rolesNow = null; return;
    }
    const open = roles.findIndex(r => r.classList.contains("is-open"));
    const fr = roles.map((_, j) => j === open ? 2.2 : 1), sum = fr.reduce((a, b) => a + b, 0);
    const u = (rolesBox.clientWidth - GAP * (roles.length - 1)) / sum;
    let x = 0;
    const to = fr.map(f => { const o = { w: f * u, x }; x += f * u + GAP; return o; });
    rolesBox.style.setProperty("--w-open", (2.2 * u) + "px");
    const from = rolesNow || to;
    const set = k => {
      rolesNow = to.map((t, j) => ({ w: from[j].w + (t.w - from[j].w) * k, x: from[j].x + (t.x - from[j].x) * k }));
      roles.forEach((r, j) => { r.style.setProperty("--w", rolesNow[j].w + "px"); r.style.setProperty("--x", rolesNow[j].x + "px"); });
    };
    if (!animate || reduced || from === to) return set(1);
    const t0 = performance.now();
    const step = t => { const p = Math.min(1, (t - t0) / DUR); set(easeIO(p)); if (p < 1) rolesRaf = requestAnimationFrame(step); };
    rolesRaf = requestAnimationFrame(step);
  }
  addEventListener("resize", () => layoutRoles(false));
  wide.addEventListener("change", () => layoutRoles(false));

  const openRole = (i) => {
    roles.forEach((r, j) => {
      r.classList.toggle("is-open", i === j);
      $(".role__head", r).setAttribute("aria-expanded", String(i === j));
      // il contenuto delle carte chiuse non si raggiunge con Tab e non viene letto
      $(".role__body", r).inert = i !== j;
    });
    layoutRoles();
  };
  roles.forEach((r, i) => {
    const head = $(".role__head", r);
    head.addEventListener("click", () => {
      openRole(i);
      // su telefono la carta aperta resta sotto il dito
      // (scroll-margin-top tiene il titolo sotto la topbar; parte a 200 ms, mentre l'accordion finisce,
      // e a fine accordion si corregge se la carta sopra, chiudendosi, l'ha spostata)
      if (!wide.matches) {
        const go = () => head.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" });
        setTimeout(go, reduced ? 0 : 200);
        if (!reduced) setTimeout(() => { if (head.getBoundingClientRect().top < 80) go(); }, 420);
      }
    });
    if (finePointer) {
      // si apre solo se il mouse si ferma: attraversare la riga non apre tutte le carte
      let hT = 0;
      r.addEventListener("mouseenter", () => { clearTimeout(hT); if (wide.matches) hT = setTimeout(() => openRole(i), 140); });
      r.addEventListener("mouseleave", () => clearTimeout(hT));
    }
  });
  openRole(0);
  $$("[data-filter-go]").forEach(b => b.addEventListener("click", () => {
    setFilter(b.dataset.filterGo);
    $("#lavori").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  }));

  /* ---------- Lavori ---------- */
  let filter = "all";
  const filtersEl = $("#filters"), worksEl = $("#works");

  // I chip si creano una volta sola: al clic cambia solo lo stato, così il focus resta sul chip
  function renderFilters() {
    const used = [...new Set(D.works.flatMap(w => w.roles))];
    const order = Object.keys(D.roles).filter(k => used.includes(k));
    const label = (key) => key === "all" ? t("works.all") : tx(D.roles[key]);
    const count = (key) => key === "all" ? D.works.length : D.works.filter(w => w.roles.includes(key)).length;
    if (filtersEl.dataset.ready) {
      $$(".chip", filtersEl).forEach(b => { b.firstChild.textContent = label(b.dataset.filter); b.lastChild.textContent = `, ${count(b.dataset.filter)} ${t(count(b.dataset.filter) === 1 ? "works.n1" : "works.n")}`; });
      return;
    }
    filtersEl.dataset.ready = "1";
    filtersEl.innerHTML = "";
    ["all", ...order].forEach(key => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "chip";
      b.dataset.filter = key;
      // il numero si vede in apice, ma si legge "Tutti, 5 lavori" e non "Tutti5"
      b.innerHTML = `<span></span><sup aria-hidden="true">${count(key)}</sup><span class="vh">, ${count(key)} ${t(count(key) === 1 ? "works.n1" : "works.n")}</span>`;
      b.firstChild.textContent = label(key);
      b.addEventListener("click", () => setFilter(key));
      filtersEl.appendChild(b);
    });
    syncFilters();
  }
  const syncFilters = () => $$(".chip", filtersEl).forEach(b => {
    const on = b.dataset.filter === filter;
    b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", String(on));
  });

  // Codice del video di YouTube: va bene sia il codice sia il link intero
  const ytIdOf = (v) => {
    const raw = v && v.youtube ? String(v.youtube).trim() : "";
    if (/^[\w-]{11}$/.test(raw)) return raw;
    const m = raw.match(/(?:[?&]v=|youtu\.be\/|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/);
    return m ? m[1] : "";
  };
  const hasVideo = (w) => !!(w.video && (ytIdOf(w.video) || w.video.src));

  function coverHTML(w, sizes) {
    const c = w.cover || {};
    if (c.type === "image") {
      const m = (window.MINI || {})["/" + c.src];
      const rel = u => u.replace(/^\//, "");
      const set = m && m.m ? ` srcset="${[[m.m, 600], [m.n, 900], [m.l, 1200]].filter(x => x[0]).map(x => `${rel(x[0])} ${x[1]}w`).join(", ")}, ${esc(c.src)} ${m.w}w" sizes="${sizes || "(max-width: 600px) 100vw, (max-width: 1100px) 50vw, 610px"}"` : "";
      return `<img src="${esc(c.src)}"${set} alt="" loading="lazy" width="${m ? m.w : 1356}" height="${m ? m.h : 569}">`;
    }
    if (c.type === "brand") return `<div class="art art--brand"><b>${c.label}</b></div>`;
    if (c.type === "japan") return `<div class="art art--japan"><b>${c.label}</b><i></i></div>`;
    if (c.type === "live") return `<div class="art art--live"><b>${c.label}</b></div>`;
    return `<div class="art art--brand"><b>${tx(w.title)}</b></div>`;
  }

  const matches = (w) => filter === "all" || w.roles.includes(filter);
  // le prime due carte visibili sono larghe (prima lo faceva :nth-child, che conta anche le nascoste)
  const markWide = () => { let n = 0; $$(".work", worksEl).forEach(c => c.classList.toggle("is-wide", !c.classList.contains("is-hidden") && n++ < 2)); };
  const updateEmpty = (n) => {
    let p = $(".works__empty", worksEl);
    if (n) { p?.remove(); return; }
    if (!p) { p = document.createElement("p"); p.className = "works__empty"; worksEl.appendChild(p); }
    p.textContent = t("works.empty");
  };

  // Disegna le carte. Nessuna animazione qui: al cambio lingua i testi cambiano sul posto.
  // Ogni carta è un <article> con il titolo <h3>; il pulsante sta nel titolo e con ::after
  // copre tutta la carta: HTML valido e titoli raggiungibili con la navigazione per titoli.
  function renderWorks() {
    worksEl.innerHTML = "";
    D.works.forEach((w) => {
      const card = document.createElement("article");
      card.className = "work" + (matches(w) ? "" : " is-hidden");
      card.dataset.id = w.id;
      card.style.viewTransitionName = "work-" + String(w.id).replace(/[^\w-]/g, "");
      card.innerHTML = `
        <div class="work__cover">
          ${w.status === "soon" ? `<span class="badge-soon">${t("works.soon")}</span>` : ""}
          <span class="work__open" aria-hidden="true">↗</span>
          ${hasVideo(w) ? `<span class="work__play" aria-hidden="true">▶</span>` : ""}
          ${coverHTML(w)}
        </div>
        <div class="work__meta">
          <span class="work__kicker">${tx(w.kicker)} · ${w.year}</span>
          <h3 class="work__title"><button type="button" class="work__hit">${tx(w.title)}<span class="vh">: ${t("works.open")}</span></button></h3>
          <div class="work__tags">${w.roles.map(r => `<span>${tx(D.roles[r])}</span>`).join("")}</div>
        </div>`;
      $(".work__hit", card).addEventListener("click", () => openWork(w));
      if (finePointer && !reduced) tilt(card);
      worksEl.appendChild(card);
    });
    markWide();
    updateEmpty(D.works.filter(matches).length);
    watchLoops();
  }

  // Inclinazione 3D che segue il mouse: risposta rapida mentre si muove, ritorno morbido all'uscita
  function tilt(card) {
    let rect = null, raf = 0, ev = null, pressed = false, rx = 0, ry = 0;
    const paint = () => { card.style.transform = `perspective(1000px) rotateY(${rx}deg) rotateX(${ry}deg) translateY(-3px) scale(${pressed ? .98 : 1})`; };
    card.addEventListener("pointerdown", () => { pressed = true; if (rect) paint(); });
    card.addEventListener("pointerup", () => { pressed = false; if (rect) paint(); });
    card.addEventListener("pointerenter", () => {
      rect = card.getBoundingClientRect();
      card.style.transition = "transform .12s linear, border-color var(--d-base), opacity var(--d-fast)";
    });
    card.addEventListener("pointermove", e => {
      ev = e;
      if (raf || !rect) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (!rect) return;
        const x = (ev.clientX - rect.left) / rect.width - .5, y = (ev.clientY - rect.top) / rect.height - .5;
        rx = x * 4; ry = -y * 4; paint();
      });
    });
    card.addEventListener("pointerleave", () => {
      cancelAnimationFrame(raf); raf = 0; rect = null; pressed = false;
      card.style.transition = "transform .6s var(--ease-out), border-color var(--d-base), opacity var(--d-fast)";
      card.style.transform = "";
    });
  }

  // Cambio filtro: le carte restano nel DOM. Con le View Transitions si spostano al loro posto;
  // senza, quelle che escono sfumano e solo quelle che entrano fanno la loro animazione.
  let filterTimer = 0;
  function setFilter(key) {
    if (key === filter) return;
    filter = key;
    syncFilters();
    const cards = $$(".work", worksEl);
    const shown = cards.filter(c => matches(D.works.find(w => w.id === c.dataset.id)));
    const apply = () => {
      cards.forEach(c => { c.classList.remove("is-leaving"); c.classList.toggle("is-hidden", !shown.includes(c)); });
      markWide(); updateEmpty(shown.length);
    };
    clearTimeout(filterTimer);
    if (reduced) return apply();
    if (document.startViewTransition) { document.startViewTransition(apply); return; }
    const leaving = cards.filter(c => !c.classList.contains("is-hidden") && !shown.includes(c));
    const entering = shown.filter(c => c.classList.contains("is-hidden"));
    leaving.forEach(c => c.classList.add("is-leaving"));
    filterTimer = setTimeout(() => {
      apply();
      entering.forEach((c, i) => {
        c.style.animation = "none"; c.offsetWidth;
        c.style.animation = `fadeUp var(--d-enter) ${i * 50}ms var(--ease-out) both`;
        c.addEventListener("animationend", () => { c.style.animation = ""; }, { once: true });
      });
    }, leaving.length ? 150 : 0);
  }

  /* ---------- Finestra di dettaglio ---------- */
  const modal = $("#modal"), modalBody = $("#modalBody");
  const canDialog = typeof modal.showModal === "function";
  const openModal = (html) => {
    clearTimeout(clearTimer);
    modalBody.innerHTML = html;
    if (canDialog) modal.showModal(); else modal.setAttribute("open", "");
    modal.scrollTop = 0;
    if (!(history.state && history.state.modal)) { try { history.pushState({ modal: 1 }, ""); } catch (_) {} }
    // con Indietro la pagina resta dov'è (niente piccolo salto del ripristino dello scroll)
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  };
  // Alla chiusura (✕, Esc, clic fuori) il video si ferma subito; il resto si svuota
  // finita la dissolvenza d'uscita.
  let clearTimer = 0;
  const cleanModal = () => {
    $$("video", modalBody).forEach(v => v.pause());
    $$("iframe", modalBody).forEach(f => f.remove());
    clearTimeout(clearTimer);
    clearTimer = setTimeout(() => { if (!modal.open) modalBody.innerHTML = ""; }, reduced ? 0 : 220);
  };
  modal.addEventListener("close", cleanModal);
  // chiusa con ✕, Esc o clic fuori: si toglie anche la voce aggiunta alla cronologia
  modal.addEventListener("close", () => { if (!modal.open && history.state && history.state.modal) history.back(); });
  addEventListener("popstate", () => {
    if (modal.open) closeModal();
    if ("scrollRestoration" in history) setTimeout(() => { history.scrollRestoration = "auto"; }, 0);
  });
  const closeModal = () => { if (canDialog) modal.close(); else { modal.removeAttribute("open"); cleanModal(); } };
  $("#modalClose").addEventListener("click", closeModal);
  modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });

  function openWork(w) {
    let media;
    const v = w.video;
    const ytId = ytIdOf(v);
    if (ytId) {
      media = `<div class="vplayer${v.vertical ? " vplayer--vertical" : ""}" id="vp">
        <div class="vplayer__poster">${coverHTML(w, "(max-width: 960px) 100vw, 960px")}</div>
        <button class="vplayer__btn" type="button" aria-label="${t("works.play")}"><span aria-hidden="true">▶</span></button>
        <small class="vplayer__note">${t("works.ytnote")}</small>
      </div>`;
    } else if (v && v.src) {
      media = `<div class="vplayer${v.vertical ? " vplayer--vertical" : ""}">
        <video src="${esc(v.src)}"${v.poster ? ` poster="${esc(v.poster)}"` : ""} controls playsinline preload="none" controlslist="nodownload" aria-label="${esc(tx(w.title))}"></video>
      </div>`;
    } else if (w.gallery) {
      media = `<div class="carousel${w.fit === "contain" ? " carousel--contain" : ""}" id="car">
        <div class="carousel__track">${w.gallery.map((src, i) => `<img src="${esc(src)}" alt="${esc(tx(w.title))} ${i + 1}" draggable="false">`).join("")}</div>
        <button class="carousel__nav carousel__nav--prev" type="button" aria-label="${t("aria.prev")}">‹</button>
        <button class="carousel__nav carousel__nav--next" type="button" aria-label="${t("aria.next")}">›</button>
        <div class="carousel__dots">${w.gallery.map((_, i, a) => `<button type="button" aria-label="${t("aria.slide").replace("{i}", i + 1).replace("{n}", a.length)}"></button>`).join("")}</div>
        <span class="carousel__count"></span>
      </div>`;
    } else {
      media = `<div class="modal__media">${coverHTML(w, "(max-width: 960px) 100vw, 960px")}</div>`;
    }
    const link = w.link
      ? `<a class="btn btn--accent" href="${esc(w.link.href)}" ${w.link.href.startsWith("#") ? "" : 'target="_blank" rel="noopener"'} data-close>${tx(w.link)} ↗</a>`
      : "";
    openModal(`${media}
      <div class="modal__content">
        <span class="work__kicker">${tx(w.kicker)} · ${w.year}</span>
        <h3 id="modalTitle">${tx(w.title)}</h3>
        <p>${tx(w.summary)}</p>
        <ul>${(tx(w.points) || []).map(p => `<li>${p}</li>`).join("")}</ul>
        ${w.lesson ? `<p class="work__lesson">${tx(w.lesson)}</p>` : ""}
        ${link}
      </div>`);
    // link interno (es. "Vedi lo schema"): prima si toglie la voce del modal dalla cronologia,
    // poi si va alla sezione, così non resta un Indietro in più
    $$("[data-close]", modalBody).forEach(a => a.addEventListener("click", e => {
      const h = a.getAttribute("href");
      if (!h.startsWith("#")) return;
      e.preventDefault();
      const go = () => {
        try { history.pushState(null, "", h); } catch (_) {}
        const t = document.querySelector(h);
        if (t) t.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
      };
      if (history.state && history.state.modal) addEventListener("popstate", () => setTimeout(go, 0), { once: true });
      else setTimeout(go, 0);
      closeModal();
    }));
    if (ytId) {
      const vp = $("#vp");
      $(".vplayer__btn", vp).addEventListener("click", () => {
        vp.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0&playsinline=1" title="${esc(tx(w.title))}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
        // il pulsante play non esiste più: il focus passa al lettore, non si perde sul body.
        // Nota: con il focus dentro l'iframe Esc arriva a YouTube, non alla pagina;
        // la ✕ resta sopra il lettore e si raggiunge con Maiusc+Tab.
        $("iframe", vp).focus();
      });
    } else if (w.gallery) carousel($("#car"));
  }

  function carousel(root) {
    const track = $(".carousel__track", root), dots = $$(".carousel__dots button", root), count = $(".carousel__count", root);
    const n = dots.length; let i = 0, fadeT = 0;
    const mark = () => {
      dots.forEach((d, j) => d.setAttribute("aria-current", String(j === i)));
      count.textContent = `${i + 1}/${n}`;
    };
    // Avanti e indietro scorre; dall'ultima alla prima (e viceversa) la foto di arrivo
    // compare in dissolvenza sopra quella di partenza, senza riavvolgere e senza schermo vuoto.
    let ghost = null;
    const go = (k) => {
      const next = (k + n) % n, wrap = Math.abs(next - i) > 1 && (k < 0 || k >= n);
      i = next; mark();
      clearTimeout(fadeT);
      if (ghost) { ghost.remove(); ghost = null; }
      track.style.transition = "";
      if (wrap && !reduced && track.children[i]) {
        const src = track.children[i];
        ghost = src.cloneNode(true);
        ghost.removeAttribute("loading");
        Object.assign(ghost.style, { position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: getComputedStyle(src).objectFit, opacity: "0", transition: "opacity 220ms var(--ease-out)", pointerEvents: "none" });
        ghost.setAttribute("aria-hidden", "true"); ghost.alt = "";
        track.after(ghost);
        void ghost.offsetWidth;
        ghost.style.opacity = "1";
        const g = ghost;
        fadeT = setTimeout(() => {
          track.style.transition = "none"; track.style.transform = `translateX(${-i * 100}%)`;
          void track.offsetWidth; track.style.transition = "";
          g.remove(); if (ghost === g) ghost = null;
        }, 240);
        return;
      }
      track.style.transform = `translateX(${-i * 100}%)`;
    };
    $(".carousel__nav--prev", root).addEventListener("click", () => go(i - 1));
    $(".carousel__nav--next", root).addEventListener("click", () => go(i + 1));
    dots.forEach((d, j) => d.addEventListener("click", () => go(j)));
    // trascinamento: ai bordi oppone resistenza; conta la velocità degli ultimi 100 ms del gesto
    let sx = null, dx = 0, hist = [];
    track.addEventListener("pointerdown", e => { sx = e.clientX; dx = 0; hist = [[performance.now(), e.clientX]]; track.style.transition = "none"; track.setPointerCapture(e.pointerId); });
    track.addEventListener("pointermove", e => {
      if (sx === null) return;
      dx = e.clientX - sx;
      hist.push([performance.now(), e.clientX]);
      while (hist.length > 2 && hist[hist.length - 1][0] - hist[0][0] > 100) hist.shift();
      const edge = (i === 0 && dx > 0) || (i === n - 1 && dx < 0);
      track.style.transform = `translateX(calc(${-i * 100}% + ${edge ? dx * .35 : dx}px))`;
    });
    const end = () => {
      if (sx === null) return;
      track.style.transition = ""; sx = null;
      const [t1, x1] = hist[0], [t2, x2] = hist[hist.length - 1];
      const v = (x2 - x1) / Math.max(16, t2 - t1);
      const edge = (i === 0 && dx > 0) || (i === n - 1 && dx < 0);
      if (!edge && (Math.abs(dx) > 50 || (Math.abs(v) > .4 && Math.abs(dx) > 10))) go(i + (dx < 0 ? 1 : -1)); else go(i);
    };
    track.addEventListener("pointerup", end); track.addEventListener("pointercancel", end);
    root.tabIndex = 0;
    root.addEventListener("keydown", e => { if (e.key === "ArrowLeft") go(i - 1); if (e.key === "ArrowRight") go(i + 1); });
    track.style.transform = "translateX(0)"; mark();
  }

  /* ---------- Timeline del percorso ---------- */
  const MIN = 2013, now = new Date();
  const NOW = now.getFullYear() + (now - new Date(now.getFullYear(), 0, 1)) / (365.25 * 864e5);
  const MAX = Math.max(2027, Math.ceil(NOW + .02));
  const COLORS = { work: "var(--accent)", project: "var(--blue)", study: "var(--violet)" };
  const MONTHS = { it: ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"], en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] };
  const tlInner = $("#tlInner"), tlScroll = $("#tlScroll"), ruler = $("#tlRuler"), playhead = $("#playhead");
  const pct = (y) => ((y - MIN) / (MAX - MIN)) * 100;
  const items = D.timeline.map(it => ({
    ...it,
    vs: Math.max(it.clipStart ?? it.start, MIN),
    ve: it.end ?? NOW,
    cut: (it.clipStart ?? it.start) < MIN
  }));
  let pos = NOW - .02, playing = 0, lastKey = "";

  // righello
  for (let y = MIN; y <= MAX; y++) {
    const tk = document.createElement("span");
    tk.className = "tl__tick"; tk.style.left = pct(y) + "%"; tk.textContent = y;
    ruler.appendChild(tk);
    if (y < MAX) [.25, .5, .75].forEach(q => {
      const m = document.createElement("span"); m.className = "tl__tick tl__tick--minor"; m.style.left = pct(y + q) + "%"; ruler.appendChild(m);
    });
  }
  // clip
  items.forEach((it, idx) => {
    const track = $(`.tl__track[data-track="${it.track}"]`);
    const b = document.createElement("button");
    b.type = "button";
    b.className = "clip" + (it.end === null ? " clip--open" : "") + (it.cut ? " clip--cut" : "");
    b.style.left = pct(it.vs) + "%"; b.style.width = (pct(it.ve) - pct(it.vs)) + "%";
    b.style.setProperty("--tc", COLORS[it.track]);
    b.dataset.idx = idx;
    b.addEventListener("click", () => { stop(); seek(it.vs + Math.min(.06, (it.ve - it.vs) / 2)); });
    it.el = b;
    track.appendChild(b);
  });
  // Il percorso anche in elenco, per chi vuole leggerlo in cinque secondi senza la timeline
  const tlList = $("#tlListItems");
  const KIND = { work: { it: "Lavoro", en: "Work" }, study: { it: "Formazione", en: "Education" }, project: { it: "Progetto", en: "Project" } };
  function renderTimelineList() {
    if (!tlList) return;
    const sorted = [...items].sort((a, b) => (b.end ?? 9999) - (a.end ?? 9999) || b.start - a.start);
    tlList.innerHTML = sorted.map(it => `<li style="--tc:${COLORS[it.track]}"><b>${tx(it.title)}</b> <span>${tx(it.org)}</span> <span class="tl-list__when">${tx(it.when)}</span> <span class="tl-list__kind">${tx(KIND[it.track])}</span></li>`).join("");
  }
  function renderTimelineLabels() {
    renderTimelineList();
    items.forEach(it => {
      it.el.innerHTML = `<span aria-hidden="true">${tx(it.short ?? it.title)}</span>`;
      it.el.dataset.short = tx(it.short ?? it.title);
      it.el.title = `${tx(it.title)} · ${tx(it.when)}`;
      // il nome accessibile deve contenere il testo visibile (WCAG 2.5.3): se la sigla non è nel titolo, la si mette davanti
      const sh = tx(it.short ?? it.title), ti = tx(it.title);
      const re = sh.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const inTitle = new RegExp(`(^|\\W)${re}(\\W|$)`, "i").test(ti);
      it.el.setAttribute("aria-label", `${inTitle ? "" : sh + ": "}${ti}, ${tx(it.when)}`);
    });
    markShortClips();
  }
  // le clip troppo strette per il testo mostrano l'etichetta accanto, invece di "El" o "W"
  function markShortClips() {
    const w = ruler.clientWidth;
    items.forEach(it => {
      const short = ((pct(it.ve) - pct(it.vs)) / 100) * w < 70;
      const labelW = (it.el.dataset.short || "").length * 7 + 20;
      const right = (pct(it.ve) / 100) * w;
      const next = items.filter(o => o !== it && o.track === it.track && o.vs >= it.ve - .001).sort((a, b) => a.vs - b.vs)[0];
      const hitsNext = next && right + labelW > (pct(next.vs) / 100) * w;
      it.el.classList.toggle("is-short", short);
      it.el.classList.toggle("is-short--up", short && (right + labelW > w || hitsNext));
      it._lw = labelW;
    });
    // due etichette sopra troppo vicine: resta solo la prima
    items.forEach(it => {
      if (!it.el.classList.contains("is-short--up")) { it.el.classList.remove("is-short--none"); return; }
      const cx = ((pct(it.vs) + pct(it.ve)) / 200) * w;
      const clash = items.some(o => o !== it && o.track === it.track && o.vs < it.vs && o.el.classList.contains("is-short--up") && !o.el.classList.contains("is-short--none")
        && Math.abs(((pct(o.vs) + pct(o.ve)) / 200) * w - cx) < (o._lw + it._lw) / 2);
      it.el.classList.toggle("is-short--none", clash);
    });
  }

  const labelOffset = () => ruler.offsetLeft;
  function seek(y, scrollInto = true) {
    pos = clamp(y, MIN, MAX);
    const w = ruler.clientWidth;
    const x = labelOffset() + (pct(pos) / 100) * w;
    // transform invece di left: niente ricalcolo del layout a ogni fotogramma
    playhead.style.transform = `translateX(${x}px)`;
    playhead.setAttribute("aria-valuenow", pos.toFixed(2));
    playhead.setAttribute("aria-valuetext", fmtYear(pos));
    if (scrollInto) {
      const vw = tlScroll.clientWidth, sl = tlScroll.scrollLeft;
      if (playing) {
        // durante il play la timeline scorre in continuo, con la testina verso il centro;
        // il fattore dipende dal tempo trascorso, non dagli fps (60 o 120 Hz fanno lo stesso)
        const k = 1 - Math.pow(1 - .12, Math.min(lastDt, .1) * 60);
        tlScroll.scrollLeft = sl + ((x - vw * .5) - sl) * k;
      } else if (x < sl + labelOffset() + 20 || x > sl + vw - 40) {
        tlScroll.scrollTo({ left: x - vw / 2, behavior: reduced ? "auto" : "smooth" });
      }
    }
    updateViewer();
  }
  const fmtYear = (y) => {
    const yr = Math.floor(y), m = clamp(Math.floor((y - yr) * 12), 0, 11);
    return `${MONTHS[lang][m]} ${yr}`;
  };

  const viewerClips = $("#viewerClips"), viewerTc = $("#viewerTc");
  let viewerPrev = pos;
  function updateViewer(force = false) {
    // il nuovo contenuto entra dal basso andando avanti, dall'alto tornando indietro;
    // mentre si trascina la testina (o al cambio lingua) niente animazione
    const dir = pos >= viewerPrev ? 1 : -1; viewerPrev = pos;
    viewerTc.textContent = fmtYear(Math.min(pos, NOW)) + (pos >= NOW - .03 ? ` · ${t("path.now")}` : "");
    const act = items.filter(it => pos >= it.vs && pos <= it.ve + .001);
    const key = act.map(a => a.el.dataset.idx).join(",");
    items.forEach(it => it.el.classList.toggle("is-active", act.includes(it)));
    if (key === lastKey && !force) return;
    lastKey = key;
    if (!act.length) { viewerClips.innerHTML = `<p class="viewer__empty">${t("path.empty")}</p>`; return; }
    const trackName = { work: "V1 · " + (lang === "en" ? "Work" : "Lavoro"), project: "V2 · " + (lang === "en" ? "Projects" : "Progetti"), study: "A1 · " + (lang === "en" ? "Education" : "Formazione") };
    viewerClips.dataset.anim = (tlDrag || force || reduced) ? "off" : "on";
    viewerClips.style.setProperty("--dy", (dir * 8) + "px");
    viewerClips.innerHTML = act.map(it => `
      <div class="vclip" style="--tc:${COLORS[it.track]}">
        <span class="vclip__track">${trackName[it.track]}</span>
        <h3 class="vclip__title">${tx(it.title)}</h3>
        <span><span class="vclip__org">${tx(it.org)}</span> <span class="vclip__when">· ${tx(it.when)}</span></span>
        <p class="vclip__text">${tx(it.text)}</p>
        ${it.cert ? `<button type="button" class="link-btn vclip__cert" data-cert="${it.el.dataset.idx}">${t("path.cert")} →</button>` : ""}
      </div>`).join("");
    $$("[data-cert]", viewerClips).forEach(b => b.addEventListener("click", () => {
      const it = items[+b.dataset.cert];
      openModal(`<div class="modal__content" style="padding-top:60px">
        <span class="work__kicker">${tx(it.org)} · ${tx(it.when)}</span>
        <h3 id="modalTitle">${tx(it.title)}</h3>
        <img class="modal__cert" src="${esc(it.cert)}" alt="${esc(tx(it.title))}" loading="lazy">
        ${it.cert2 ? `<img class="modal__cert" style="margin-top:14px" src="${esc(it.cert2)}" alt="${esc(tx(it.title))}" loading="lazy">` : ""}
      </div>`);
    }));
  }

  // trascinamento della testina e del righello
  const yearFromX = (clientX) => {
    const r = ruler.getBoundingClientRect();
    return MIN + ((clientX - r.left) / r.width) * (MAX - MIN);
  };
  let tlDrag = false;
  const startDrag = (e) => { tlDrag = true; stop(); e.currentTarget.setPointerCapture(e.pointerId); seek(yearFromX(e.clientX), false); };
  const moveDrag = (e) => { if (tlDrag) seek(yearFromX(e.clientX), false); };
  const endDrag = () => { if (!tlDrag) return; tlDrag = false; lastKey = ""; updateViewer(); };
  [playhead, ruler].forEach(el => {
    el.addEventListener("pointerdown", startDrag);
    el.addEventListener("pointermove", moveDrag);
    el.addEventListener("pointerup", endDrag);
    el.addEventListener("pointercancel", endDrag);
  });
  playhead.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") { stop(); seek(pos - 1 / 12); e.preventDefault(); }
    if (e.key === "ArrowRight") { stop(); seek(pos + 1 / 12); e.preventDefault(); }
  });

  // play, pausa, J K L
  const playBtn = $("#tPlay");
  let lastT = 0, lastDt = 0;
  function frame(ts) {
    if (!playing) return;
    const dt = lastT ? (ts - lastT) / 1000 : 0; lastT = ts; lastDt = dt;
    let next = pos + dt * 1.1 * playing;
    // si ferma solo quando arriva al bordo nella direzione in cui sta andando
    // (prima il primo fotogramma, fermo su MIN, fermava subito il play)
    if ((playing > 0 && next >= MAX) || (playing < 0 && next <= MIN)) { seek(clamp(next, MIN, MAX)); return stop(); }
    seek(next);
    requestAnimationFrame(frame);
  }
  function play(dir = 1) {
    // dalla fine si riparte dall'inizio subito, senza scorrimento morbido che il follow interromperebbe
    if (dir > 0 && pos >= NOW - .05) { tlScroll.scrollLeft = 0; seek(MIN, false); }
    playing = playing && Math.sign(playing) === dir ? clamp(playing * 2, -4, 4) : dir;
    lastT = 0; playBtn.textContent = "❚❚"; playBtn.setAttribute("aria-label", t("aria.pause"));
    playhead.classList.add("is-playing");
    requestAnimationFrame(frame);
  }
  function stop() { playing = 0; playBtn.textContent = "▶"; playBtn.setAttribute("aria-label", "Play"); playhead.classList.remove("is-playing"); }
  playBtn.addEventListener("click", () => playing ? stop() : play(1));
  const edges = () => [...new Set(items.flatMap(it => [it.vs]).concat(MIN))].sort((a, b) => a - b);
  $("#tPrev").addEventListener("click", () => { stop(); const e = edges().filter(x => x < pos - .02); seek(e.length ? e[e.length - 1] + .01 : MIN); });
  $("#tNext").addEventListener("click", () => { stop(); const e = edges().find(x => x > pos + .02); seek(e !== undefined ? e + .01 : NOW); });

  let editorVisible = false;
  new IntersectionObserver(([en]) => { editorVisible = en.isIntersecting; }, { threshold: .35 }).observe($("#editor"));

  addEventListener("keydown", e => {
    if (isTyping() || e.metaKey || e.ctrlKey || e.altKey) return;
    if (modal.open) return;
    if (/^[1-4]$/.test(e.key)) {
      const sec = $("#ruoli");
      openRole(+e.key - 1);
      const r = sec.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) sec.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
      return;
    }
    if (!editorVisible) return;
    const k = e.key.toLowerCase();
    if (k === " " && document.activeElement?.tagName !== "BUTTON") { e.preventDefault(); playing ? stop() : play(1); }
    else if (k === "k") stop();
    else if (k === "l") play(1);
    else if (k === "j") play(-1);
    else if ((k === "arrowleft" || k === "arrowright") && document.activeElement === document.body) {
      stop(); seek(pos + (k === "arrowleft" ? -1 : 1) / 12); e.preventDefault();
    }
  });

  addEventListener("resize", () => { seek(pos, false); markShortClips(); });

  /* ---------- Schema del setup ---------- */
  const ICONS = {
    cam: '<svg viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="3"/><circle cx="12" cy="7" r="2"/><path d="M10 18h4"/></svg>',
    mic: '<svg viewBox="0 0 24 24"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"/></svg>',
    desk: '<svg viewBox="0 0 24 24"><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 13h.01M11 13h6"/><path d="M6 20h12"/></svg>',
    cut: '<svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/></svg>',
    layers: '<svg viewBox="0 0 24 24"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/><path d="m3 17.5 9 5 9-5" opacity=".5"/></svg>',
    frame: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 14h9M15 8h3M8 21h8"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-9.6A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.4C19 15.6 12 20 12 20Z"/></svg>',
    tripod: '<svg viewBox="0 0 24 24"><rect x="8" y="3" width="8" height="5" rx="1"/><path d="M12 8v5M12 13l-5 8M12 13l5 8M12 13v8"/></svg>',
    out: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0 1 16 0"/><path d="M7.5 12a4.5 4.5 0 0 1 9 0"/><circle cx="12" cy="12" r="1.5"/><path d="M12 14v7"/></svg>'
  };
  let mode = "live", activeNode = "cams";
  const chain = $("#chain"), info = $("#setupInfo");
  // La catena si ricostruisce solo al cambio di modalità (con l'entrata a cascata) o di lingua
  // (senza animazione). Il clic su un nodo cambia solo lo stato e il pannello sotto.
  function renderChain(animate = false) {
    const ids = D.setup.modes[mode];
    if (!ids.includes(activeNode)) activeNode = ids[0];
    chain.innerHTML = "";
    chain.style.setProperty("--n", ids.length);
    ids.forEach((id, i) => {
      const n = D.setup.nodes[id];
      const b = document.createElement("button");
      b.type = "button"; b.className = "node" + (id === activeNode ? " is-on" : "");
      b.dataset.id = id;
      b.style.setProperty("--i", i);
      b.setAttribute("aria-pressed", String(id === activeNode));
      b.innerHTML = `${ICONS[n.icon]}<span class="node__role">${tx(n.role)}</span><span class="node__title">${tx(n.title)}</span><span class="wire" aria-hidden="true"></span>`;
      b.addEventListener("click", () => selectNode(id));
      chain.appendChild(b);
    });
    if (animate && !reduced) {
      chain.classList.remove("is-enter"); void chain.offsetWidth; chain.classList.add("is-enter");
      const last = chain.lastElementChild;
      if (last) last.addEventListener("animationend", () => chain.classList.remove("is-enter"), { once: true });
    }
    renderInfo(false);
  }
  function selectNode(id) {
    if (id === activeNode) return;
    activeNode = id;
    $$(".node", chain).forEach(x => { const on = x.dataset.id === id; x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", String(on)); });
    renderInfo(true);
  }
  function renderInfo(fade) {
    const n = D.setup.nodes[activeNode];
    info.innerHTML = `<div class="setup__infoin${fade && !reduced ? " is-swap" : ""}"><h3>${tx(n.title)} · <span class="muted">${tx(n.role)}</span></h3><p>${tx(n.text)}</p>${n.points ? `<ul>${tx(n.points).map(x => `<li>${x}</li>`).join("")}</ul>` : ""}</div>`;
  }
  $$(".mode").forEach(b => b.addEventListener("click", () => {
    if (mode === b.dataset.mode) return;
    mode = b.dataset.mode;
    $$(".mode").forEach(x => { x.classList.toggle("is-on", x === b); x.setAttribute("aria-pressed", String(x === b)); });
    renderChain(true);
  }));

  /* ---------- Contatti ---------- */
  const form = $("#contactForm"), subj = $("#f-subject");
  const topicBtns = $$("#topics button");
  const isTopic = v => !v.trim() || topicBtns.some(x => x.textContent.trim() === v.trim());
  topicBtns.forEach(b => b.addEventListener("click", () => {
    const on = b.getAttribute("aria-pressed") !== "true";
    topicBtns.forEach(x => { const me = x === b && on; x.classList.toggle("is-on", me); x.setAttribute("aria-pressed", String(me)); });
    // l'oggetto si riempie solo se è vuoto o se contiene ancora un argomento rapido
    if (isTopic(subj.value)) { subj.value = on ? b.textContent.trim() : ""; subj.dispatchEvent(new Event("input")); }
  }));
  subj.addEventListener("input", () => { if (!subj.value.trim() || !isTopic(subj.value)) topicBtns.forEach(x => { x.classList.remove("is-on"); x.setAttribute("aria-pressed", "false"); }); });

  const EMAILJS = { service: "service_de9wyxm", template: "template_0f9xlh8", key: "lvOiba2EF6BEEfMoS" };
  const msg = $("#formMsg"), sendBtn = $("#sendBtn"), sendText = $("#sendText");
  form.addEventListener("submit", async e => {
    e.preventDefault();
    form.classList.add("was-checked");
    msg.className = "form__msg"; msg.setAttribute("role", "status");
    const fields = [["f-name", "miss.name"], ["f-email", "miss.email"], ["f-subject", "miss.subject"], ["f-message", "miss.message"], ["f-consent", "miss.consent"]];
    fields.forEach(([id]) => { const el = $("#" + id); el.setAttribute("aria-invalid", String(!el.validity.valid)); el.setAttribute("aria-describedby", "formMsg"); });
    if (!form.checkValidity()) {
      const bad = fields.filter(([id]) => !$("#" + id).validity.valid);
      const names = bad.map(([id, k]) => id === "f-email" && $("#" + id).value ? t("miss.emailBad") : t(k));
      msg.setAttribute("role", "alert");
      msg.textContent = `${t("form.missing")} ${names.join(", ")}.`;
      msg.classList.add("err");
      $("#" + bad[0][0]).focus();
      return;
    }
    sendBtn.disabled = true; sendText.textContent = t("form.sending");
    try {
      if (!window.emailjs) throw new Error("EmailJS non caricato");
      emailjs.init({ publicKey: EMAILJS.key });
      await emailjs.sendForm(EMAILJS.service, EMAILJS.template, form);
      msg.textContent = t("form.ok"); msg.classList.add("ok");
      form.reset(); form.classList.remove("was-checked");
      $$("#topics button").forEach(x => { x.classList.remove("is-on"); x.setAttribute("aria-pressed", "false"); });
      $$("[aria-invalid]", form).forEach(x => x.removeAttribute("aria-invalid"));
    } catch (err) {
      console.error(err);
      msg.setAttribute("role", "alert");
      msg.innerHTML = t("form.err"); msg.classList.add("err");
    } finally {
      sendBtn.disabled = false;
      sendText.textContent = lang === "en" ? window.I18N_EN["form.send"] : "Invia messaggio";
    }
  });

  $("#year").textContent = new Date().getFullYear();

  /* ---------- Avvio ---------- */
  applyLang();
  requestAnimationFrame(() => {
    seek(pos, false);
    tlScroll.scrollLeft = tlScroll.scrollWidth;
    seek(pos, false);
  });
})();

/* Protezione delle immagini: niente menu del tasto destro né trascinamento su foto e video.
   Non è una cassaforte (uno screenshot resta possibile), ma scoraggia il "salva con nome". */
(function () {
  function media(e) { return e.target && e.target.closest && e.target.closest('img, video, picture, figure, .lb'); }
  document.addEventListener('contextmenu', function (e) { if (media(e)) e.preventDefault(); });
  document.addEventListener('dragstart', function (e) { if (media(e)) e.preventDefault(); });
})();
