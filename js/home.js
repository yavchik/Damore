/* D'AMORE — інтерактив головної сторінки */
(function () {
  "use strict";
  const DM = window.DM, I = DM.icon, esc = DM.esc;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- Відкриття діалогів за data-open ---------- */
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-open]");
    if (t) document.getElementById(t.dataset.open)?.showModal();
  });

  /* ---------- 1. Hero-відео: окреме джерело для телефона та десктопа ---------- */
  (function hero() {
    const video = $("[data-hero-video]");
    if (!video) return;
    const mq = matchMedia("(max-width: 760px)");
    const apply = () => {
      const kind = mq.matches ? "mobile" : "desktop";
      if (video.dataset.kind === kind) return;
      video.dataset.kind = kind;
      video.poster = video.dataset[kind + "Poster"];
      video.src = video.dataset[kind];
      if (!DM.reduced()) video.play().catch(() => {});
    };
    apply();
    mq.addEventListener("change", apply);
    // Пауза поза екраном — економимо батарею
    new IntersectionObserver(([en]) => {
      if (DM.reduced()) return;
      en.isIntersecting ? video.play().catch(() => {}) : video.pause();
    }).observe(video);
  })();

  /* ---------- 2. Стрічка: дублюємо групу для безшовного циклу ---------- */
  $$("[data-marquee]").forEach(track => {
    const g = track.firstElementChild;
    track.appendChild(g.cloneNode(true));
  });

  /* ---------- 3. Скретч-знижка (canvas) ---------- */
  (function scratch() {
    const root = $("[data-bonus]");
    if (!root) return;
    const stage = $("[data-bonus-stage]", root);
    const canvas = $("[data-bonus-canvas]", root);
    const cta = $("[data-bonus-cta]", root);
    const hint = $("[data-bonus-hint]", root);
    const state = $("[data-bonus-state]", root);
    const ctx = canvas.getContext("2d");
    let revealed = false, painted = false, lastW = 0, checkTimer = 0, last = null;

    const reveal = (silent) => {
      if (revealed) return;
      revealed = true;
      root.classList.add("is-revealed");
      cta.removeAttribute("tabindex");
      hint.textContent = "Твоя знижка відкрита ♥";
      state.hidden = false;
      try { localStorage.setItem("dm-discount", "1"); } catch {}
      DM.renderCart?.();
      if (!silent) DM.toast("Знижку −10% збережено — вона чекає в кошику");
    };
    if (DM.discountActive()) { reveal(true); return; }

    // Зображення сердець для розмитої копії
    const heartImgs = $$(".bonus__hearts svg", root).slice(0, 2).map(svg => {
      const img = new Image();
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(svg));
      return img;
    });

    function paint() {
      const r = stage.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      lastW = r.width;
      // Малюємо сцену в маленький canvas і масштабуємо — так отримуємо м'яке розмиття без canvas.filter
      const k = 0.09;
      const small = document.createElement("canvas");
      small.width = Math.max(8, Math.round(r.width * k));
      small.height = Math.max(8, Math.round(r.height * k));
      const s = small.getContext("2d");
      s.fillStyle = "#E8DFD4";
      s.fillRect(0, 0, small.width, small.height);
      const hearts = $$(".heart", root);
      hearts.forEach((h, i) => {
        const b = h.getBoundingClientRect(), img = heartImgs[i];
        if (img && img.complete) s.drawImage(img, (b.left - r.left) * k, (b.top - r.top) * k, b.width * k, b.height * k);
      });
      // Текст правої колонки — прямокутниками кольору тексту
      $$(".bonus__copy .h2 span, .bonus__copy p, .bonus__copy .btn", root).forEach(el => {
        const b = el.getBoundingClientRect();
        s.fillStyle = el.matches(".btn") ? "#75604E" : el.matches(".accent") ? "#8A735F" : el.matches("p") ? "#9C8F84" : "#2D2521";
        s.globalAlpha = el.matches("p") ? .55 : .85;
        s.fillRect((b.left - r.left) * k, (b.top - r.top + b.height * .15) * k, b.width * k * (el.matches("p") ? .9 : .82), b.height * .7 * k);
        s.globalAlpha = 1;
      });
      boxBlur(s, small.width, small.height, 2, 3);
      // Поступове збільшення в 2 рази — білінійна інтерполяція дає м'який градієнт без «пікселів»
      let src = small;
      while (src.width * 2 < canvas.width) {
        const up = document.createElement("canvas");
        up.width = src.width * 2; up.height = src.height * 2;
        const u = up.getContext("2d");
        u.imageSmoothingEnabled = true; u.imageSmoothingQuality = "high";
        u.drawImage(src, 0, 0, up.width, up.height);
        src = up;
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
      ctx.drawImage(src, 0, 0, canvas.width, canvas.height);
      painted = true;
    }

    // Простий box blur по пікселях маленького canvas (кілька проходів ≈ гаусове розмиття)
    function boxBlur(c, w, h, r, passes) {
      const img = c.getImageData(0, 0, w, h), d = img.data, tmp = new Uint8ClampedArray(d.length);
      const pass = (a, b, horizontal) => {
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          let R = 0, G = 0, B = 0, n = 0;
          for (let k = -r; k <= r; k++) {
            const xx = horizontal ? Math.min(w - 1, Math.max(0, x + k)) : x;
            const yy = horizontal ? y : Math.min(h - 1, Math.max(0, y + k));
            const i = (yy * w + xx) * 4; R += a[i]; G += a[i + 1]; B += a[i + 2]; n++;
          }
          const o = (y * w + x) * 4; b[o] = R / n; b[o + 1] = G / n; b[o + 2] = B / n; b[o + 3] = 255;
        }
      };
      for (let p = 0; p < passes; p++) { pass(d, tmp, true); pass(tmp, d, false); }
      c.putImageData(img, 0, 0);
    }

    function scratchAt(x, y) {
      if (revealed || !painted) return;
      const r = canvas.getBoundingClientRect();
      const sx = canvas.width / r.width, sy = canvas.height / r.height;
      const px = (x - r.left) * sx, py = (y - r.top) * sy;
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineCap = ctx.lineJoin = "round";
      ctx.lineWidth = 64 * sx;
      ctx.beginPath();
      if (last) ctx.moveTo(last.x, last.y); else ctx.moveTo(px - .1, py);
      ctx.lineTo(px, py);
      ctx.stroke();
      last = { x: px, y: py };
      if (!checkTimer) checkTimer = setTimeout(check, 220);
    }
    function check() {
      checkTimer = 0;
      if (revealed) return;
      // Рахуємо стерту частку лише в центральній зоні контенту
      const grid = $(".bonus__grid", root).getBoundingClientRect(), r = canvas.getBoundingClientRect();
      const sx = canvas.width / r.width;
      const x0 = Math.max(0, (grid.left - r.left) * sx), y0 = Math.max(0, (grid.top - r.top) * sx);
      const w = Math.min(canvas.width - x0, grid.width * sx), h = Math.min(canvas.height - y0, grid.height * sx);
      if (w < 1 || h < 1) return;
      const data = ctx.getImageData(x0, y0, w, h).data;
      let clear = 0, total = 0;
      for (let i = 3; i < data.length; i += 4 * 16) { total++; if (data[i] < 40) clear++; }
      if (clear / total > 0.5) reveal();
    }

    const move = e => {
      if (e.pointerType === "mouse" || e.buttons || e.pointerType === "touch" || e.pointerType === "pen") scratchAt(e.clientX, e.clientY);
    };
    canvas.addEventListener("pointerdown", e => { last = null; if (e.pointerType !== "mouse") canvas.setPointerCapture(e.pointerId); scratchAt(e.clientX, e.clientY); });
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", () => { last = null; });
    canvas.addEventListener("pointerleave", () => { last = null; });
    $("[data-bonus-reveal]", root).addEventListener("click", () => { reveal(); cta.focus({ preventScroll: true }); });

    const start = () => paint();
    Promise.all(heartImgs.map(img => img.decode ? img.decode().catch(() => {}) : null)).then(() => (document.fonts ? document.fonts.ready : null)).then(start);
    if ("ResizeObserver" in window) new ResizeObserver(() => {
      if (!revealed && Math.abs(stage.getBoundingClientRect().width - lastW) > 40) paint();
    }).observe(stage);
  })();

  /* ---------- 4. Порівняння до / після ---------- */
  (function compare() {
    const el = $("[data-compare]");
    if (!el) return;
    const handle = $(".compare__handle", el);
    const buttons = $$("[data-compare-set]");
    let pos = 50, dragging = false;
    const set = (v, animate) => {
      pos = Math.max(0, Math.min(100, v));
      el.classList.toggle("is-animating", !!animate);
      el.style.setProperty("--pos", pos + "%");
      handle.setAttribute("aria-valuenow", Math.round(pos));
      handle.setAttribute("aria-valuetext", `Частка фото «До»: ${Math.round(pos)}%`);
      buttons.forEach(b => b.setAttribute("aria-pressed", String(Number(b.dataset.compareSet) === Math.round(pos))));
      $(".compare__tag--before", el).style.opacity = pos < 8 ? 0 : 1;
      $(".compare__tag--after", el).style.opacity = pos > 92 ? 0 : 1;
    };
    const fromX = x => { const r = el.getBoundingClientRect(); set(((x - r.left) / r.width) * 100); };
    el.addEventListener("pointerdown", e => { dragging = true; el.setPointerCapture(e.pointerId); fromX(e.clientX); });
    el.addEventListener("pointermove", e => { if (dragging) fromX(e.clientX); });
    el.addEventListener("pointerup", () => { dragging = false; });
    el.addEventListener("pointercancel", () => { dragging = false; });
    handle.addEventListener("keydown", e => {
      const step = e.shiftKey ? 10 : 2;
      if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); set(pos - step); }
      if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); set(pos + step); }
      if (e.key === "Home") { e.preventDefault(); set(0); }
      if (e.key === "End") { e.preventDefault(); set(100); }
    });
    buttons.forEach(b => b.addEventListener("click", () => set(Number(b.dataset.compareSet), true)));
    set(50);
    // Підказка-рух при першій появі
    if (!DM.reduced()) {
      const io = new IntersectionObserver(([en]) => {
        if (!en.isIntersecting) return;
        io.disconnect();
        setTimeout(() => set(64, true), 500);
        setTimeout(() => set(38, true), 1150);
        setTimeout(() => set(50, true), 1800);
      }, { threshold: .5 });
      io.observe(el);
    }
  })();

  /* ---------- 5. Безперервна карусель колекції ---------- */
  (function carousel() {
    const root = $("[data-carousel]");
    if (!root) return;
    const viewport = $("[data-carousel-viewport]", root), track = $("[data-carousel-track]", root);
    const progress = $("[data-carousel-progress]");
    const tile = (p, clone) => `<a class="product-tile" href="product.html?id=${p.id}" ${clone ? 'aria-hidden="true" tabindex="-1"' : ""} draggable="false">
        <img src="${p.image}" alt="${clone ? "" : esc(p.alt)}" width="960" height="1280" loading="lazy" draggable="false">
        <span class="product-tile__step">Step ${p.step}</span>
        <div class="product-tile__body"><h3>${esc(p.name)}</h3><p>${esc(p.description)}</p></div></a>`;
    track.innerHTML = DM.products.map(p => tile(p)).join("") + DM.products.map(p => tile(p, true)).join("") + DM.products.map(p => tile(p, true)).join("");
    let x = 0, setW = 0, speed = 0.35, hover = false, dragging = false, startX = 0, startOffset = 0, moved = 0, target = null, raf = 0, visible = true;
    const measure = () => {
      const tiles = track.children, n = DM.products.length;
      setW = tiles[n].offsetLeft - tiles[0].offsetLeft;
    };
    const wrap = () => { if (!setW) return; while (x <= -setW) x += setW; while (x > 0) x -= setW; };
    const step = () => (track.children[1].offsetLeft - track.children[0].offsetLeft);
    function frame() {
      raf = 0;
      if (target !== null) {
        const d = target - x;
        x += d * 0.12;
        if (Math.abs(d) < .5) { x = target; target = null; }
      } else if (!hover && !dragging && !DM.reduced()) x -= speed;
      wrap();
      track.style.transform = `translate3d(${x}px,0,0)`;
      if (progress && setW) progress.style.setProperty("--p", ((-x % setW) / setW).toFixed(4));
      if (visible) raf = requestAnimationFrame(frame);
    }
    const kick = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };
    measure();
    addEventListener("resize", () => { measure(); wrap(); });
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; kick(); }).observe(root);
    viewport.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") hover = true; });
    viewport.addEventListener("pointerleave", () => { hover = false; });
    viewport.addEventListener("pointerdown", e => {
      dragging = true; moved = 0; startX = e.clientX; startOffset = x; target = null;
    });
    addEventListener("pointermove", e => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      moved = Math.max(moved, Math.abs(dx));
      if (moved > 6) { viewport.classList.add("is-dragging"); if (!viewport.hasPointerCapture?.(e.pointerId)) try { viewport.setPointerCapture(e.pointerId); } catch {} }
      x = startOffset + dx;
    });
    const end = () => { dragging = false; viewport.classList.remove("is-dragging"); };
    addEventListener("pointerup", end);
    addEventListener("pointercancel", end);
    viewport.addEventListener("click", e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
    $("[data-carousel-prev]", root).addEventListener("click", () => { target = (target ?? x) + step(); kick(); });
    $("[data-carousel-next]", root).addEventListener("click", () => { target = (target ?? x) - step(); kick(); });
    root.addEventListener("focusin", e => {
      const a = e.target.closest(".product-tile"); if (!a) return;
      hover = true;
      const vr = viewport.getBoundingClientRect(), ar = a.getBoundingClientRect();
      if (ar.left < vr.left || ar.right > vr.right) { target = x - (ar.left - vr.left) + 40; }
    });
    root.addEventListener("focusout", () => { hover = false; });
    kick();
  })();

  /* ---------- 6. Маніфест: слова підсвічуються під час прокручування ---------- */
  (function words() {
    const el = $("[data-words]");
    if (!el) return;
    const accentWord = el.querySelector("em")?.textContent;
    const text = el.textContent.trim();
    el.setAttribute("aria-label", text);
    el.innerHTML = text.split(/\s+/).map(w => `<span class="w${w === accentWord ? " w--accent" : ""}" aria-hidden="true">${esc(w)}</span>`).join(" ");
    const ws = $$(".w", el);
    if (DM.reduced()) { ws.forEach(w => w.classList.add("is-lit")); return; }
    let ticking = false;
    const update = () => {
      ticking = false;
      const r = el.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (innerHeight * .85 - r.top) / (r.height + innerHeight * .35)));
      const n = Math.round(p * ws.length);
      ws.forEach((w, i) => w.classList.toggle("is-lit", i < n));
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  })();

  /* ---------- 7. Ритуал: п'ять кроків, фото змінюється з активним кроком ---------- */
  (function ritual() {
    const list = $("[data-ritual-steps]"), photos = $("[data-ritual-photos]");
    if (!list) return;
    list.innerHTML = DM.products.map((p, i) => `<li class="ritual-step reveal" data-step="${i}">
        <span class="ritual-step__num">0${p.step}</span>
        <div><span class="ritual-step__label">STEP ${p.step} / ${p.label}</span>
        <h3>${esc(p.name)}</h3><p>${esc(p.purpose)} ${esc(p.hook)}</p>
        <a class="link-line" href="product.html?id=${p.id}">Детальніше ${I.arrow}</a></div></li>`).join("");
    photos.innerHTML = DM.products.map((p, i) => `<img src="${p.image}" alt="" width="960" height="1280" loading="lazy" class="${i === 0 ? "is-active" : ""}">`).join("");
    const steps = $$(".ritual-step", list), imgs = $$("img", photos);
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      const i = Number(en.target.dataset.step);
      list.classList.add("has-active");
      steps.forEach((s, j) => s.classList.toggle("is-active", i === j));
      imgs.forEach((im, j) => im.classList.toggle("is-active", i === j));
    }), { rootMargin: "-45% 0px -45% 0px" });
    steps.forEach(s => io.observe(s));
    DM.observeReveals(list);
  })();

  /* ---------- 8. Відеомозаїка ---------- */
  (function mosaic() {
    const rail = $("[data-mosaic]");
    if (!rail) return;
    const videos = [
      { src: "assets/video/lab-1.mp4", poster: "assets/video/lab-1.webp", label: "Процес створення догляду" },
      { src: "assets/video/hero-mobile.mp4", poster: "assets/video/hero-mobile.webp", label: "Колекція Moment for me" },
      { src: "assets/video/lab-2.mp4", poster: "assets/video/lab-2.webp", label: "За лаштунками лабораторії" },
      { src: "assets/video/cinematic.mp4", poster: "assets/video/cinematic.webp", label: "Деталі D’AMORE" },
      { src: "assets/video/hero-desktop.mp4", poster: "assets/video/hero-desktop.webp", label: "Крок 1 — шампунь", pos: "88% 50%" },
      { src: "assets/video/lab-1.mp4", poster: "assets/video/lab-1.webp", label: "Текстури та деталі" }
    ];
    const deco = [["c1", ""], ["c3 word", "Для себе"], ["c2", ""], ["c4 word", "Не потім"], ["c5", ""], ["c3", ""], ["c2 word", "Moment"], ["c1", ""], ["c4", ""], ["c5 word", "for me"], ["c3", ""], ["c2", ""]];
    const col = (v, i, clone) => `<div class="mosaic__col" ${clone ? 'aria-hidden="true"' : ""}>
        <div class="tile tile--deco ${deco[(i * 2) % deco.length][0]}">${deco[(i * 2) % deco.length][1]}</div>
        <button class="tile tile--video" type="button" data-video="${v.src}" ${clone ? 'tabindex="-1"' : ""} aria-label="Відкрити відео: ${esc(v.label)}">
          <video muted loop playsinline preload="none" poster="${v.poster}" data-src="${v.src}" ${v.pos ? `style="object-position:${v.pos}"` : ""}></video>
          <span class="tile__play"><i>${I.play}</i>${esc(v.label)}</span>
        </button>
        <div class="tile tile--deco ${deco[(i * 2 + 1) % deco.length][0]}">${deco[(i * 2 + 1) % deco.length][1]}</div>
      </div>`;
    rail.innerHTML = videos.map((v, i) => col(v, i)).join("") + videos.map((v, i) => col(v, i, true)).join("");
    if (DM.reduced()) return;
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      const v = en.target;
      if (en.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); }
      else v.pause();
    }), { rootMargin: "0px 100px" });
    $$("video", rail).forEach(v => io.observe(v));
  })();

  /* ---------- Перегляд відео у діалозі ---------- */
  (function viewer() {
    const dialog = $("#video-dialog");
    if (!dialog) return;
    const video = $("video", dialog);
    document.addEventListener("click", e => {
      const t = e.target.closest("[data-video]");
      if (!t) return;
      video.src = t.dataset.video;
      dialog.showModal();
      video.play().catch(() => {});
    });
    dialog.addEventListener("close", () => { video.pause(); video.removeAttribute("src"); video.load(); });
  })();

  DM.observeReveals();
})();
