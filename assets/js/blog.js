/* Andrea Albano · Blog: menu, filtri e barra di lettura. */
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Menu su telefono */
  const burger = $("#burger"), nav = $("#nav");
  const setMenu = (open) => {
    burger.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  };
  burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
  $$("a", nav).forEach(a => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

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

  /* Clip video: con "riduci movimento" non partono da sole, e compaiono i comandi */
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    $$(".loopvid video").forEach(v => { v.removeAttribute("autoplay"); v.pause(); v.controls = true; });
  }

  /* Visore a schermo intero: tutte le foto del post, con frecce, tastiera e swipe */
  const lb = $("#lb");
  const shots = [];
  $$("[data-zoom] img, .gallery__item img, .prose p > img").forEach(img => {
    const fig = img.closest("figure");
    const cap = fig && !fig.classList.contains("gallery") ? $(".photo__cap", fig)?.textContent : "";
    const link = img.closest("a.gallery__item");
    // nel visore va sempre la foto intera, non la miniatura scelta dal srcset
    shots.push({ src: link ? link.href : (img.dataset.full || img.currentSrc || img.src), alt: img.alt, cap: cap || "" });
    const i = shots.length - 1;
    const open = e => { e.preventDefault(); show(i); };
    (link || img).addEventListener("click", open);
    if (!link) {
      img.tabIndex = 0; img.setAttribute("role", "button");
      img.setAttribute("aria-label", (img.alt ? img.alt + ". " : "") + "Apri la foto a schermo intero");
      img.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") open(e); });
    }
  });
  let cur = 0, opener = null;
  const lbImg = $("#lbImg"), lbCap = $("#lbCap"), lbCount = $("#lbCount");
  function show(i) {
    if (!lb || !shots.length) return;
    cur = (i + shots.length) % shots.length;
    const s = shots[cur];
    lbImg.classList.add("is-loading");
    lbImg.onload = () => lbImg.classList.remove("is-loading");
    lbImg.src = s.src; lbImg.alt = s.alt;
    lbCap.textContent = s.cap;
    lbCount.textContent = `${cur + 1} / ${shots.length}`;
    lb.classList.toggle("is-single", shots.length < 2);
    if (!lb.open) { opener = document.activeElement; lb.showModal(); }
    // si precaricano entrambe le vicine, così avanti e indietro sono pronte
    if (shots.length > 1) [cur + 1, cur - 1].forEach(k => { new Image().src = shots[(k + shots.length) % shots.length].src; });
  }
  // la foto si scarica e si decodifica prima di entrare: mai la foto vecchia con il numero nuovo
  const ready = src => { const im = new Image(); im.src = src; return (im.decode ? im.decode() : Promise.resolve()).catch(() => {}); };
  if (lb) {
    const lbSpin = document.createElement("span");
    lbSpin.className = "lb__spin"; lbSpin.setAttribute("aria-hidden", "true");
    lbImg.after(lbSpin);
    const clearDrag = () => { lbImg.style.translate = ""; lbImg.style.opacity = ""; };
    // cambio foto: quella vecchia esce dal lato verso cui si va, la nuova entra dall'altro
    let busy = false;
    const step = async (dir, fromX = 0) => {
      if (shots.length < 2 || busy) return;
      if (reduced || !lbImg.animate) { clearDrag(); show(cur + dir); return; }
      busy = true;
      const next = (cur + dir + shots.length) % shots.length;
      const loaded = ready(shots[next].src);
      const out = lbImg.animate(
        [{ translate: `${fromX}px 0`, opacity: lbImg.style.opacity || 1 }, { translate: `${-dir * 60}px 0`, opacity: 0 }],
        { duration: 140, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" });
      await out.finished.catch(() => {});
      clearDrag();
      lbImg.style.opacity = "0";
      out.cancel();
      // su rete lenta, dopo 300 ms compare un puntino che lampeggia
      const spinT = setTimeout(() => lb.classList.add("is-waiting"), 300);
      await Promise.race([loaded, new Promise(r => setTimeout(r, 4000))]);
      clearTimeout(spinT); lb.classList.remove("is-waiting");
      if (!lb.open) { lbImg.style.opacity = ""; busy = false; return; }
      show(next);
      lbImg.style.opacity = "";
      await lbImg.animate([{ translate: `${dir * 60}px 0`, opacity: 0 }, { translate: "0 0", opacity: 1 }],
        { duration: 240, easing: "cubic-bezier(.16,1,.3,1)" }).finished.catch(() => {});
      busy = false;
    };
    $("#lbClose").addEventListener("click", () => lb.close());
    $("#lbPrev").addEventListener("click", () => step(-1));
    $("#lbNext").addEventListener("click", () => step(1));
    lb.addEventListener("click", e => { if (e.target === lb || e.target.classList.contains("lb__fig")) lb.close(); });
    // la foto resta durante la dissolvenza di chiusura; si toglie solo dopo
    lb.addEventListener("close", () => {
      opener?.focus?.();
      setTimeout(() => { if (!lb.open) lbImg.removeAttribute("src"); }, 220);
    });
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
      x0 = e.clientX; dx = 0; hist = [[performance.now(), e.clientX]];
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
