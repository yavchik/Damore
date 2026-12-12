/* D'AMORE — сторінка каталогу: категорії, сортування, картки товарів */
(function () {
  "use strict";
  const DM = window.DM, I = DM.icon, esc = DM.esc;
  const cats = document.querySelector("[data-cats]");
  const list = document.querySelector("[data-products]");
  const title = document.querySelector("[data-cat-title]");
  const count = document.querySelector("[data-cat-count]");
  const sort = document.querySelector("[data-sort]");

  const params = new URLSearchParams(location.search);
  let current = DM.findCategory(params.get("cat")) ? params.get("cat") : DM.categories[0].id;

  const plural = n => (n % 10 === 1 && n % 100 !== 11) ? "засіб" : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) ? "засоби" : "засобів";

  cats.innerHTML = DM.categories.map(c => {
    const n = DM.products.filter(p => p.category === c.id).length;
    return `<button class="cat-tile" type="button" data-cat="${c.id}" aria-pressed="${c.id === current}">
      <span class="cat-tile__img"><img src="${c.image}" alt="" width="512" height="512" loading="lazy"></span>
      <strong>${esc(c.name)}</strong><small>${c.available ? `${n} ${plural(n)}` : "скоро"}</small></button>`;
  }).join("");

  const card = (p, i) => `<article class="product-card reveal" style="--d:${(i % 3) * 70}ms">
      <div class="product-card__top"><a class="product-card__media" href="product.html?id=${p.id}" aria-label="${esc(p.name)}">
        <img src="${p.image}" alt="${esc(p.alt)}" width="960" height="1280" loading="lazy">
        ${p.gallery ? `<img src="${p.gallery[0]}" alt="" width="960" height="1280" loading="lazy">` : ""}
        <span class="product-card__badge">Step ${p.step} / ${p.label}</span>
      </a>
      <button class="product-card__add" type="button" data-add="${p.id}" aria-label="Додати «${esc(p.name)}» в кошик">${I.bag}<span>В кошик</span></button></div>
      <div class="product-card__body">
        <small>MOMENT FOR ME</small>
        <h3><a href="product.html?id=${p.id}">${esc(p.name)}</a></h3>
        <p>${esc(p.description)}</p>
        <div class="product-card__price"><span>Ціна уточнюється</span><a class="link-line" href="product.html?id=${p.id}">Детальніше ${I.arrow}</a></div>
      </div>
    </article>`;

  function render() {
    const cat = DM.findCategory(current);
    let items = DM.products.filter(p => p.category === current);
    if (sort.value === "az") items.sort((a, b) => a.name.localeCompare(b.name, "uk"));
    else if (sort.value === "za") items.sort((a, b) => b.name.localeCompare(a.name, "uk"));
    else items.sort((a, b) => a.step - b.step);
    title.textContent = cat.name;
    count.textContent = items.length ? `${items.length} ${plural(items.length)}` : "скоро в каталозі";
    sort.parentElement.hidden = !items.length;
    document.title = `${cat.name} — каталог D’AMORE`;
    cats.querySelectorAll("[data-cat]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.cat === current)));

    if (!items.length) {
      list.innerHTML = `<div class="empty-cat reveal">
        <img src="${cat.image}" alt="" width="512" height="512" loading="lazy">
        <div>
          <p class="eyebrow">Скоро в D’AMORE</p>
          <h3 class="h2">${esc(cat.name)}</h3>
          <p>${esc(cat.short)}. Категорія готується до запуску — а поки познайомся з колекцією, з якої почалася історія бренду.</p>
          <div class="empty-cat__actions">
            <button class="btn" type="button" data-cat-go="cold-reconstruction">Холодна реконструкція ${I.arrow}</button>
            <a class="link-line" href="#sub-email">Повідомити про запуск</a>
          </div>
        </div></div>`;
    } else {
      list.innerHTML = `<div class="product-grid">${items.map(card).join("")}</div>`;
    }
    DM.observeReveals(list);
  }

  const select = id => {
    current = id;
    const url = new URL(location.href);
    url.searchParams.set("cat", id);
    history.replaceState(null, "", url);
    render();
  };
  cats.addEventListener("click", e => { const b = e.target.closest("[data-cat]"); if (b) select(b.dataset.cat); });
  list.addEventListener("click", e => {
    const b = e.target.closest("[data-cat-go]");
    if (b) { select(b.dataset.catGo); document.querySelector(".catalog-bar").scrollIntoView({ behavior: DM.reduced() ? "auto" : "smooth" }); }
  });
  sort.addEventListener("change", render);
  render();
})();
