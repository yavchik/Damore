/* D'AMORE — сторінка «Місія»: паралакс фото, відеокарусель виробництва, список колекції */
(function () {
  "use strict";
  const DM = window.DM, esc = DM.esc;

  /* Список колекції з посиланнями на товари */
  const numbered = document.querySelector("[data-numbered]");
  if (numbered) numbered.innerHTML = DM.products.map(p => `<li><a href="product.html?id=${p.id}">${esc(p.name)}</a></li>`).join("");

  /* Легкий паралакс фото першого екрана */
  const frame = document.querySelector("[data-parallax]");
  if (frame && !DM.reduced()) {
    let ticking = false;
    const paint = () => {
      ticking = false;
      const r = frame.getBoundingClientRect();
      const phase = Math.max(-1, Math.min(1, (innerHeight / 2 - (r.top + r.height / 2)) / innerHeight));
      frame.style.setProperty("--shift", (-6 + phase * -4).toFixed(2) + "%");
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }, { passive: true });
    paint();
  }

  /* Відеокарусель: передня картка + сусіди позаду */
  const film = document.querySelector("[data-film]");
  if (!film) return;
  const clips = [
    { src: "assets/video/lab-1.mp4", poster: "assets/video/lab-1.webp", caption: "Процес створення догляду" },
    { src: "assets/video/lab-2.mp4", poster: "assets/video/lab-2.webp", caption: "За лаштунками лабораторії" },
    { src: "assets/video/hero-mobile.mp4", poster: "assets/video/hero-mobile.webp", caption: "Колекція Moment for me" }
  ];
  const caption = document.querySelector("[data-film-caption]");
  const dotsWrap = document.querySelector("[data-film-dots]");
  film.innerHTML = clips.map((c, i) => `<div class="film__card" data-i="${i}" role="group" aria-label="Відео ${i + 1} з ${clips.length}: ${esc(c.caption)}">
      <video muted loop playsinline preload="none" poster="${c.poster}" data-src="${c.src}" aria-label="${esc(c.caption)}"></video></div>`).join("");
  dotsWrap.innerHTML = clips.map((c, i) => `<button type="button" aria-label="Відео ${i + 1}" aria-pressed="${i === 0}"></button>`).join("");
  const cards = [...film.querySelectorAll(".film__card")], dots = [...dotsWrap.children];
  let current = 0, timer = 0, visible = false, paused = false;

  function layout() {
    const n = cards.length;
    cards.forEach((card, i) => {
      let o = (i - current + n) % n;
      if (o > n / 2) o -= n;
      const abs = Math.abs(o);
      card.style.zIndex = String(10 - abs);
      card.style.transform = `translate(-50%,-50%) translateX(${o * 62}%) scale(${abs ? 0.8 : 1}) rotate(${o * 3}deg)`;
      card.style.filter = abs ? "brightness(.5) saturate(.8)" : "none";
      card.style.opacity = abs > 1 ? "0" : "1";
      const v = card.querySelector("video");
      if (visible && abs <= 1 && !DM.reduced()) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); }
      else v.pause();
    });
    dots.forEach((d, i) => d.setAttribute("aria-pressed", String(i === current)));
    caption.textContent = clips[current].caption;
  }
  const go = i => { current = (i + cards.length) % cards.length; layout(); restart(); };
  const restart = () => {
    clearTimeout(timer);
    if (visible && !paused && !DM.reduced()) timer = setTimeout(() => go(current + 1), 5600);
  };
  dots.forEach((d, i) => d.addEventListener("click", () => go(i)));
  cards.forEach((c, i) => c.addEventListener("click", () => { if (i !== current) go(i); }));
  film.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { paused = true; clearTimeout(timer); } });
  film.addEventListener("pointerleave", () => { paused = false; restart(); });
  film.addEventListener("keydown", e => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(current + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(current - 1); }
  });
  let sx = null;
  film.addEventListener("pointerdown", e => { sx = e.clientX; });
  film.addEventListener("pointerup", e => { if (sx !== null && Math.abs(e.clientX - sx) > 40) go(current + (e.clientX < sx ? 1 : -1)); sx = null; });
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; layout(); restart(); }, { threshold: .25 }).observe(film);
  layout();
})();
