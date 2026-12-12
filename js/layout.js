/* D'AMORE — спільні компоненти: шапка, меню, кошик, футер, прелоадер, появи */
(function () {
  "use strict";
  const DM = window.DM;
  document.documentElement.classList.remove("no-js");

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  DM.reduced = () => reduced.matches;

  /* ---------- Іконки ---------- */
  const svg = (d, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
  DM.icon = {
    arrow: svg('<path d="M4 12h16m-6-6 6 6-6 6"/>'),
    arrowLeft: svg('<path d="M20 12H4m6-6-6 6 6 6"/>'),
    chevron: svg('<path d="m6 9 6 6 6-6"/>'),
    bag: svg('<path d="M6 8h12l-1 12H7L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    minus: svg('<path d="M5 12h14"/>'),
    close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    trash: svg('<path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
    check: svg('<path d="m5 12 5 5 9-10"/>'),
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
    heart: '<svg viewBox="0 0 44 48" fill="currentColor" aria-hidden="true"><path d="M22 12C13-3-1 3 4 19c3 10 13 20 18 25 6-7 18-20 18-30C40 0 28-1 22 12Z"/></svg>',
    spark: svg('<path d="M12 3v4m0 10v4M3 12h4m10 0h4M6 6l2.5 2.5m7 7L18 18M6 18l2.5-2.5m7-7L18 6"/>'),
    compare: svg('<path d="m9 7-5 5 5 5M15 7l5 5-5 5"/>'),
    instagram: svg('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/>')
  };
  const I = DM.icon;
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  DM.esc = esc;

  const page = document.body.dataset.page || "";
  const logo = (cls = "") => `<a class="logo ${cls}" href="index.html" aria-label="D’AMORE — на головну">
      <img src="assets/img/damore-logo-badge.svg" alt="" width="38" height="52">
      <span class="logo__text"><strong>D’AMORE</strong><small>Moment for me</small></span></a>`;

  /* ---------- Прелоадер ---------- */
  const pre = document.querySelector(".preloader");
  const finishLoad = () => {
    document.documentElement.classList.add("is-loaded");
    if (pre) { pre.classList.add("is-done"); setTimeout(() => pre.remove(), 600); }
  };
  if (pre && !sessionStorage.getItem("dm-visited")) {
    sessionStorage.setItem("dm-visited", "1");
    const start = performance.now();
    const go = () => setTimeout(finishLoad, Math.max(0, 900 - (performance.now() - start)));
    if (document.readyState === "complete") go(); else addEventListener("load", go, { once: true });
    setTimeout(finishLoad, 2200);
  } else {
    if (pre) pre.remove();
    requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add("is-loaded")));
  }

  /* ---------- Шапка ---------- */
  const headerSlot = document.querySelector("[data-header]");
  if (headerSlot) {
    const cats = DM.categories.map(c => `<li><a href="catalog.html?cat=${c.id}">${esc(c.name)}${c.available ? `<small>${DM.products.filter(p => p.category === c.id).length} засобів</small>` : "<small>скоро</small>"}</a></li>`).join("");
    const isCatalog = page === "catalog" || page === "product";
    headerSlot.outerHTML = `
    <header class="site-header" id="top">
      <div class="container header-row">
        ${logo()}
        <nav class="main-nav" aria-label="Головна навігація">
          <div class="nav-drop" data-drop>
            <button type="button" aria-expanded="false" aria-controls="catalog-drop" ${isCatalog ? 'aria-current="page"' : ""}>Каталог ${I.chevron}</button>
            <div class="dropdown" id="catalog-drop">
              <div>
                <span class="dropdown__kicker">Категорії каталогу</span>
                <ul class="dropdown__list">${cats}</ul>
              </div>
              <a class="dropdown__promo" href="catalog.html"><img src="assets/img/collection.webp" alt="" loading="lazy"><span>Увесь каталог →</span></a>
            </div>
          </div>
          <a href="mission.html" ${page === "mission" ? 'aria-current="page"' : ""}>Місія D’AMORE</a>
          <a href="blog.html" ${page === "blog" ? 'aria-current="page"' : ""}>Блог</a>
        </nav>
        <div class="header-actions">
          <button class="icon-btn" type="button" data-cart-open aria-label="Відкрити кошик">${I.bag}<span class="cart-count" data-cart-count>0</span></button>
          <a class="btn btn--sm" href="catalog.html">Обрати догляд</a>
          <button class="icon-btn burger" type="button" aria-expanded="false" aria-controls="mobile-nav" aria-label="Меню"><span></span><span></span><span></span></button>
        </div>
      </div>
    </header>
    <nav class="mobile-nav" id="mobile-nav" aria-label="Мобільна навігація">
      <details ${isCatalog ? "open" : ""}><summary>Каталог ${I.chevron}</summary><ul>${DM.categories.map(c => `<li><a href="catalog.html?cat=${c.id}">${esc(c.name)} ${I.arrow.replace("<svg", '<svg width="16"')}</a></li>`).join("")}</ul></details>
      <a href="mission.html">Місія D’AMORE</a>
      <a href="blog.html">Блог</a>
      <a class="btn" href="catalog.html">Обрати свій догляд ${I.arrow}</a>
      <p class="mobile-nav__meta">Твій час. Твоє волосся. Твої правила.</p>
    </nav>`;

    const header = document.querySelector(".site-header");
    const drop = header.querySelector("[data-drop]");
    const dropBtn = drop.querySelector("button");
    let dropTimer;
    const setDrop = open => { drop.classList.toggle("is-open", open); dropBtn.setAttribute("aria-expanded", String(open)); };
    drop.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { clearTimeout(dropTimer); setDrop(true); } });
    drop.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") dropTimer = setTimeout(() => setDrop(false), 160); });
    dropBtn.addEventListener("click", () => setDrop(!drop.classList.contains("is-open")));
    document.addEventListener("click", e => { if (!drop.contains(e.target)) setDrop(false); });
    drop.addEventListener("keydown", e => {
      if (e.key === "Escape") { setDrop(false); dropBtn.focus(); }
      if (e.key === "ArrowDown") { e.preventDefault(); setDrop(true); const links = [...drop.querySelectorAll("a")]; const i = links.indexOf(document.activeElement); (links[i + 1] || links[0]).focus(); }
      if (e.key === "ArrowUp") { e.preventDefault(); const links = [...drop.querySelectorAll("a")]; const i = links.indexOf(document.activeElement); (links[i - 1] || links[links.length - 1]).focus(); }
    });
    drop.addEventListener("focusout", () => setTimeout(() => { if (!drop.contains(document.activeElement)) setDrop(false); }, 0));

    const burger = header.querySelector(".burger");
    const mnav = document.getElementById("mobile-nav");
    const setMenu = open => {
      burger.setAttribute("aria-expanded", String(open));
      mnav.classList.toggle("is-open", open);
      if (open) header.classList.remove("is-hidden");
      document.body.classList.toggle("is-locked", open);
    };
    burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
    mnav.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
    addEventListener("keydown", e => { if (e.key === "Escape" && mnav.classList.contains("is-open")) { setMenu(false); burger.focus(); } });
    matchMedia("(min-width: 1025px)").addEventListener("change", e => { if (e.matches) setMenu(false); });

    let lastY = scrollY;
    const onScroll = () => {
      const y = scrollY;
      header.classList.toggle("is-scrolled", y > 8);
      const hide = y > 400 && y > lastY && !mnav.classList.contains("is-open") && !drop.classList.contains("is-open");
      header.classList.toggle("is-hidden", hide);
      lastY = y;
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Футер ---------- */
  const footerSlot = document.querySelector("[data-footer]");
  if (footerSlot) {
    const year = new Date().getFullYear();
    footerSlot.outerHTML = `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-cta">
          <h2 class="h2"><span>Не відкладай</span><span class="accent">себе на потім.</span></h2>
          <a class="btn btn--light" href="catalog.html">Обрати свій догляд ${I.arrow}</a>
        </div>
        <div class="footer-grid">
          <div class="footer-brand">
            ${logo()}
            <p>Професійний догляд за волоссям удома. Твій особистий ритуал любові до себе.</p>
          </div>
          <div>
            <h3 class="footer-title">Навігація</h3>
            <ul class="footer-list">
              <li><a href="catalog.html">Каталог товарів</a></li>
              <li><a href="mission.html">Місія D’AMORE</a></li>
              <li><a href="index.html#ritual">Ритуал догляду</a></li>
              <li><a href="blog.html">Блог</a></li>
            </ul>
          </div>
          <div>
            <h3 class="footer-title">Контакти</h3>
            <ul class="footer-list">
              <li><span>${esc(DM.site.phone)}</span></li>
              <li><span>${esc(DM.site.address)}</span></li>
            </ul>
            <div class="social"><a href="${esc(DM.site.instagram)}" target="_blank" rel="noopener noreferrer" aria-label="D’AMORE в Instagram">${I.instagram}</a></div>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© ${year} D’AMORE. Moment for me.</span>
          <a href="#top" data-to-top>Нагору ↑</a>
        </div>
      </div>
    </footer>`;
    document.querySelector("[data-to-top]")?.addEventListener("click", e => { e.preventDefault(); scrollTo({ top: 0, behavior: DM.reduced() ? "auto" : "smooth" }); });
  }

  /* ---------- Тост ---------- */
  let toastEl, toastTimer;
  DM.toast = msg => {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast"; toastEl.setAttribute("role", "status"); toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = I.check + `<span>${esc(msg)}</span>`;
    requestAnimationFrame(() => toastEl.classList.add("is-visible"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2600);
  };

  /* ---------- Кошик ----------
     Вітринний кошик на localStorage: ціни ще не підтверджені, тому замість оплати — заявка. */
  const KEY = "dm-cart";
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const write = c => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch {} render(); };
  DM.cart = {
    get: read,
    count: () => Object.values(read()).reduce((a, b) => a + b, 0),
    add(id, qty = 1) { const c = read(); c[id] = Math.min(99, (c[id] || 0) + qty); write(c); bump(); DM.toast(`«${DM.findProduct(id)?.name}» додано в кошик`); },
    set(id, qty) { const c = read(); if (qty <= 0) delete c[id]; else c[id] = Math.min(99, qty); write(c); },
    clear() { write({}); }
  };
  DM.discountActive = () => localStorage.getItem("dm-discount") === "1";

  document.body.insertAdjacentHTML("beforeend", `
    <div class="drawer-backdrop" data-cart-close></div>
    <aside class="cart-drawer" id="cart" role="dialog" aria-modal="true" aria-labelledby="cart-title" tabindex="-1">
      <div class="cart-drawer__head"><h2 id="cart-title">Кошик</h2><button class="icon-btn" type="button" data-cart-close aria-label="Закрити кошик">${I.close}</button></div>
      <div class="cart-drawer__body" data-cart-body></div>
      <div class="cart-drawer__foot" data-cart-foot></div>
    </aside>
    <dialog class="dialog" id="order-dialog" aria-labelledby="order-title">
      <div class="dialog__inner">
        <button class="icon-btn dialog__close" type="button" data-dialog-close aria-label="Закрити">${I.close}</button>
        <span class="eyebrow">Оформлення</span>
        <h2 class="h2" id="order-title">Залиш заявку</h2>
        <p>Ми зв’яжемося з тобою, щоб уточнити ціну, наявність і доставку.</p>
        <form class="form-grid" novalidate data-order-form>
          <div class="field"><label for="o-name">Ім’я</label><input id="o-name" name="name" autocomplete="name" required><span class="error" aria-live="polite"></span></div>
          <div class="field"><label for="o-phone">Телефон</label><input id="o-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+380" required><span class="error" aria-live="polite"></span></div>
          <button class="btn btn--block" type="submit">Надіслати заявку ${I.arrow}</button>
          <p style="font-size:12px">Демо-версія сайту: заявка не надсилається на сервер.</p>
        </form>
      </div>
    </dialog>`);

  const drawer = document.getElementById("cart");
  const backdrop = document.querySelector(".drawer-backdrop");
  let lastFocus = null;
  const openCart = () => {
    lastFocus = document.activeElement;
    drawer.classList.add("is-open"); backdrop.classList.add("is-open"); document.body.classList.add("is-locked");
    setTimeout(() => drawer.focus(), 50);
  };
  const closeCart = () => {
    drawer.classList.remove("is-open"); backdrop.classList.remove("is-open"); document.body.classList.remove("is-locked");
    lastFocus?.focus?.();
  };
  DM.openCart = openCart;
  document.addEventListener("click", e => {
    if (e.target.closest("[data-cart-open]")) { e.preventDefault(); openCart(); }
    if (e.target.closest("[data-cart-close]")) closeCart();
    const add = e.target.closest("[data-add]");
    if (add) { e.preventDefault(); DM.cart.add(add.dataset.add, Number(add.dataset.qty || 1)); }
  });
  addEventListener("keydown", e => { if (e.key === "Escape" && drawer.classList.contains("is-open")) closeCart(); });

  function bump() {
    const el = document.querySelector("[data-cart-count]");
    if (!el) return;
    el.classList.remove("is-bump"); void el.offsetWidth; el.classList.add("is-bump");
  }

  function render() {
    const c = read();
    const ids = Object.keys(c).filter(id => DM.findProduct(id));
    const n = ids.reduce((a, id) => a + c[id], 0);
    document.querySelectorAll("[data-cart-count]").forEach(el => { el.textContent = n; el.classList.toggle("is-visible", n > 0); });
    const body = drawer.querySelector("[data-cart-body]"), foot = drawer.querySelector("[data-cart-foot]");
    if (!ids.length) {
      body.innerHTML = `<div class="cart-empty">${I.bag}<p>Тут поки порожньо.<br>Обери свій момент для себе.</p><a class="btn btn--sm" href="catalog.html">До каталогу ${I.arrow}</a></div>`;
      foot.innerHTML = "";
      return;
    }
    body.innerHTML = ids.map(id => {
      const p = DM.findProduct(id);
      return `<div class="cart-item">
        <img src="${p.image}" alt="" width="76" height="96" loading="lazy">
        <div><h3><a href="product.html?id=${p.id}">${esc(p.name)}</a></h3><small>STEP ${p.step} / ${p.label}</small>
          <div class="qty" role="group" aria-label="Кількість">
            <button type="button" data-qty="${id}" data-d="-1" aria-label="Зменшити">${I.minus.replace("<svg", '<svg width="14"')}</button>
            <output aria-live="polite">${c[id]}</output>
            <button type="button" data-qty="${id}" data-d="1" aria-label="Збільшити">${I.plus.replace("<svg", '<svg width="14"')}</button>
          </div></div>
        <button class="cart-item__remove" type="button" data-remove="${id}" aria-label="Видалити ${esc(p.name)}">${I.trash}</button>
      </div>`;
    }).join("");
    foot.innerHTML = `
      ${DM.discountActive() ? `<div class="cart-promo">${I.heart}<span>Твоя знижка −10% буде застосована до замовлення</span></div>` : ""}
      <div class="cart-summary"><span>Товарів</span><strong>${n}</strong></div>
      <div class="cart-summary"><span>Сума</span><strong>уточнюється</strong></div>
      <p class="cart-note">Ціни й наявність підтвердимо після заявки.</p>
      <button class="btn btn--block" type="button" data-order>Оформити заявку ${I.arrow}</button>`;
  }
  drawer.addEventListener("click", e => {
    const q = e.target.closest("[data-qty]");
    if (q) { const c = read(); DM.cart.set(q.dataset.qty, (c[q.dataset.qty] || 0) + Number(q.dataset.d)); }
    const r = e.target.closest("[data-remove]");
    if (r) DM.cart.set(r.dataset.remove, 0);
    if (e.target.closest("[data-order]")) { closeCart(); document.getElementById("order-dialog").showModal(); }
  });
  addEventListener("storage", e => { if (e.key === KEY || e.key === "dm-discount") render(); });
  DM.renderCart = render;
  render();

  /* ---------- Діалоги (спільне) ---------- */
  document.addEventListener("click", e => {
    if (e.target.closest("[data-dialog-close]")) e.target.closest("dialog")?.close();
    if (e.target.matches("dialog")) {
      const r = e.target.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.target.close();
    }
  });
  const form = document.querySelector("[data-order-form]");
  form?.addEventListener("submit", e => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll("input[required]").forEach(input => {
      const err = input.parentElement.querySelector(".error");
      let msg = "";
      if (!input.value.trim()) msg = "Заповни це поле";
      else if (input.type === "tel" && input.value.replace(/\D/g, "").length < 10) msg = "Вкажи номер повністю";
      input.setAttribute("aria-invalid", msg ? "true" : "false");
      err.textContent = msg;
      if (msg && ok) { input.focus(); ok = false; }
    });
    if (!ok) return;
    form.closest("dialog").close();
    form.reset();
    DM.cart.clear();
    DM.toast("Дякуємо! Заявку прийнято — ми зв’яжемося з тобою");
  });

  /* ---------- Підписка (демо, без сервера) ---------- */
  document.querySelectorAll("[data-subscribe]").forEach(f => f.addEventListener("submit", e => {
    e.preventDefault();
    const input = f.querySelector("input[type=email]");
    const msg = f.parentElement.querySelector("[data-subscribe-msg]");
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim());
    input.setAttribute("aria-invalid", String(!ok));
    msg.textContent = ok ? "Дякуємо! Ми напишемо, щойно з’являться новинки ♥" : "Перевір, будь ласка, адресу пошти";
    if (ok) f.reset(); else input.focus();
  }));

  /* ---------- Появи при прокручуванні ---------- */
  DM.observeReveals = (root = document) => {
    const els = [...root.querySelectorAll(".reveal:not(.is-in)")];
    if (!("IntersectionObserver" in window) || DM.reduced()) { els.forEach(el => el.classList.add("is-in")); return; }
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    els.forEach(el => io.observe(el));
  };
  DM.observeReveals();
})();
