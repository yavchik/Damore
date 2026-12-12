/* D'AMORE — сторінка товару (product.html?id=...) */
(function () {
  "use strict";
  const DM = window.DM, I = DM.icon, esc = DM.esc;
  const root = document.querySelector("[data-product]");
  const id = new URLSearchParams(location.search).get("id");
  const p = DM.findProduct(id) || DM.products[0];
  const cat = DM.findCategory(p.category);
  const images = [p.image, ...(p.gallery || []), "assets/img/collection.webp"];

  document.title = `${p.name} — D’AMORE Moment for me`;
  document.querySelector('meta[name="description"]').setAttribute("content", p.description);

  root.innerHTML = `
    <ol class="breadcrumbs" aria-label="Хлібні крихти">
      <li><a href="index.html">Головна</a></li>
      <li><a href="catalog.html">Каталог</a></li>
      <li><a href="catalog.html?cat=${cat.id}">${esc(cat.name)}</a></li>
      <li aria-current="page">${esc(p.name)}</li>
    </ol>
    <div class="product__grid">
      <div class="gallery reveal">
        <div class="gallery__thumbs" role="group" aria-label="Фото товару">
          ${images.map((src, i) => `<button type="button" data-thumb="${i}" aria-current="${i === 0}" aria-label="Фото ${i + 1}"><img src="${src}" alt="" width="96" height="120" loading="lazy"></button>`).join("")}
        </div>
        <div class="gallery__main" data-zoom>
          <img src="${p.image}" alt="${esc(p.alt)}" width="960" height="1280" data-main>
          <span class="product-card__badge">Step ${p.step}</span>
        </div>
      </div>

      <div class="product__info">
        <p class="eyebrow reveal">${esc(cat.name)} · Moment for me</p>
        <h1 class="h1 reveal" style="--d:60ms">${esc(p.name)}</h1>
        <p class="product__hook reveal" style="--d:100ms">${esc(p.hook)}</p>
        <p class="product__text reveal" style="--d:140ms">${esc(p.text)}</p>

        <div class="product__price reveal" style="--d:180ms"><strong>Ціна уточнюється</strong><span>залиш заявку — підкажемо ціну й наявність</span></div>
        <div class="product__buy reveal" style="--d:200ms">
          <div class="qty qty--lg" role="group" aria-label="Кількість">
            <button type="button" data-q="-1" aria-label="Зменшити">${I.minus.replace("<svg", '<svg width="16"')}</button>
            <output data-qv aria-live="polite">1</output>
            <button type="button" data-q="1" aria-label="Збільшити">${I.plus.replace("<svg", '<svg width="16"')}</button>
          </div>
          <button class="btn" type="button" data-buy>Додати в кошик ${I.bag}</button>
        </div>

        <div class="product__facts reveal" style="--d:240ms">
          <div><small>Крок</small><strong>Step ${p.step} / 5</strong></div>
          <div><small>На пакованні</small><strong>${esc(p.label)}</strong></div>
          <div><small>Колекція</small><strong>Moment for me</strong></div>
        </div>

        <nav class="steps-line reveal" aria-label="Кроки ритуалу">
          ${DM.products.map(x => `<a href="product.html?id=${x.id}" ${x.id === p.id ? 'aria-current="page"' : ""}>0${x.step}<br>${esc(x.label)}</a>`).join("")}
        </nav>

        <div class="accordion reveal">
          <details open><summary>Призначення <i aria-hidden="true"></i></summary><div class="accordion__body"><p>${esc(p.purpose)}</p><p>${esc(p.description)}</p></div></details>
          <details><summary>Спосіб застосування <i aria-hidden="true"></i></summary><div class="accordion__body"><p>Спосіб застосування, кількість засобу та час витримки зазначені в інструкції на пакованні. Дотримуйся рекомендацій виробника.</p><p>Step 1–5 — позначення на пакованні, а не вимога використовувати всі п’ять засобів одночасно.</p></div></details>
          <details><summary>Склад <i aria-hidden="true"></i></summary><div class="accordion__body"><p>Повний склад засобу вказаний на пакованні. Перед першим використанням радимо ознайомитися з ним.</p></div></details>
          <details><summary>Доставка та оплата <i aria-hidden="true"></i></summary><div class="accordion__body"><p>Умови доставки й оплати уточнюємо після заявки — ми зв’яжемося з тобою за вказаним номером.</p></div></details>
        </div>

        <p class="quote-line product__outro reveal">${esc(p.outro)}</p>
      </div>
    </div>`;

  /* Галерея */
  const main = root.querySelector("[data-main]");
  const zoom = root.querySelector("[data-zoom]");
  root.querySelectorAll("[data-thumb]").forEach(b => b.addEventListener("click", () => {
    root.querySelectorAll("[data-thumb]").forEach(x => x.setAttribute("aria-current", String(x === b)));
    main.style.opacity = 0;
    setTimeout(() => { main.src = images[b.dataset.thumb]; main.style.opacity = 1; }, 180);
  }));
  zoom.addEventListener("click", () => zoom.classList.toggle("is-zoom"));
  zoom.addEventListener("pointermove", e => {
    if (!zoom.classList.contains("is-zoom")) return;
    const r = zoom.getBoundingClientRect();
    main.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
  });
  zoom.addEventListener("pointerleave", () => zoom.classList.remove("is-zoom"));

  /* Кількість і кошик */
  let qty = 1;
  const qv = root.querySelector("[data-qv]");
  root.querySelectorAll("[data-q]").forEach(b => b.addEventListener("click", () => {
    qty = Math.max(1, Math.min(99, qty + Number(b.dataset.q)));
    qv.textContent = qty;
  }));
  root.querySelector("[data-buy]").addEventListener("click", () => { DM.cart.add(p.id, qty); qty = 1; qv.textContent = 1; });

  /* Інші кроки */
  const related = document.querySelector("[data-related]");
  related.innerHTML = DM.products.filter(x => x.id !== p.id).map((x, i) => `<article class="product-card reveal" style="--d:${i * 60}ms">
      <div class="product-card__top"><a class="product-card__media" href="product.html?id=${x.id}" aria-label="${esc(x.name)}">
        <img src="${x.image}" alt="${esc(x.alt)}" width="960" height="1280" loading="lazy">
        <span class="product-card__badge">Step ${x.step} / ${x.label}</span>
      </a>
      <button class="product-card__add" type="button" data-add="${x.id}" aria-label="Додати «${esc(x.name)}» в кошик">${I.bag}<span>В кошик</span></button></div>
      <div class="product-card__body"><small>MOMENT FOR ME</small><h3><a href="product.html?id=${x.id}">${esc(x.name)}</a></h3></div>
    </article>`).join("");

  DM.observeReveals();
})();
