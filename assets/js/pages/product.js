import { CONFIG } from "../config.js";
import { PRODUCTS, getProduct, getCategory } from "../data.js";
import { $, $$, esc, icon, price, productCard, gallery, swatchBg, categoryUrl, track, carousel } from "../ui.js";
import { initLayout } from "../layout.js";
import { openOrder } from "../order.js";

initLayout();

const slug = location.pathname.split("/").filter(Boolean)[1] || new URLSearchParams(location.search).get("p");
const p = getProduct(slug);

if (!p) {
  document.title = "Produit introuvable | Silya";
  $("#pdp").innerHTML = `<div class="container empty"><h1 class="h2">Ce produit n'existe plus</h1><p class="lead">Il a peut-être été retiré ou son lien a changé.</p><p style="margin-top:24px"><a class="btn btn--dark" href="/collections/tout">Voir tous les produits</a></p></div>`;
  $$("main > section").forEach((s) => s.remove());
} else {
  render();
}

function render() {
  const cat = getCategory(p.category);
  const imgs = gallery(p);
  const save = p.oldPrice ? p.oldPrice - p.price : 0;
  document.title = `${p.name} | Silya`;
  document.querySelector('meta[name="description"]').content = `${p.name} à ${p.price} DH. ${p.description.slice(0, 110)}`;
  track("ViewContent", { content_name: p.name, content_ids: [p.slug], value: p.price, currency: "MAD" });

  $("#pdp").innerHTML = `
  <section class="pdp">
    <div class="container">
      <nav aria-label="Fil d'Ariane"><ol class="crumbs" style="justify-content:flex-start;margin:0">
        <li><a href="/">Accueil</a></li><li><a href="${categoryUrl(cat.slug)}">${esc(cat.name)}</a></li><li aria-current="page">${esc(p.name)}</li>
      </ol></nav>
      <div class="pdp__grid">
        <div class="gallery">
          <div class="gallery__main">
            <div class="gallery__track" id="track" tabindex="0" aria-label="Photos du produit">
              ${imgs.map((im, i) => `<img src="${im.src}" alt="${esc(p.name)}, photo ${i + 1}" width="600" height="800" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>`).join("")}
            </div>
            <span class="gallery__count" id="count" aria-live="polite">1 / ${imgs.length}</span>
            <button class="gallery__nav gallery__nav--prev" type="button" aria-label="Photo précédente">${icon("chevron-left", 20)}</button>
            <button class="gallery__nav gallery__nav--next" type="button" aria-label="Photo suivante">${icon("chevron-right", 20)}</button>
          </div>
          <div class="gallery__thumbs" id="thumbs">
            ${imgs.slice(0, 5).map((im, i) => `<button type="button" aria-label="Afficher la photo ${i + 1}" aria-current="${i === 0}" data-i="${i}"><img src="${im.src}" alt="" width="120" height="160" loading="lazy"></button>`).join("")}
          </div>
        </div>

        <form class="buy" id="buy" novalidate>
          ${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ""}
          <h1>${esc(p.name)}</h1>
          <p class="buy__price"><span class="price">${price(p.price)}</span>${p.oldPrice ? `<s class="price-old"><span class="sr-only">Prix d'origine </span>${price(p.oldPrice)}</s><span class="save">Économisez ${save} DH</span>` : ""}</p>

          <fieldset class="opt">
            <legend>Taille : <span id="size-label">${p.sizes[0]}</span></legend>
            <div class="opt__list">
              ${p.sizes.map((s, i) => `<label class="size"><input type="radio" name="size" value="${s}" ${i === 0 ? "checked" : ""}><span>${s}</span></label>`).join("")}
            </div>
          </fieldset>

          <fieldset class="opt">
            <legend>Couleur : <span id="color-label">${esc(p.colors[0].name)}</span></legend>
            <div class="opt__list">
              ${p.colors.map((c, i) => `<label class="swatch" title="${esc(c.name)}"><input type="radio" name="color" value="${i}" ${i === 0 ? "checked" : ""} aria-label="${esc(c.name)}"><span style="background:${swatchBg(c)}"></span></label>`).join("")}
            </div>
          </fieldset>

          <div class="opt">
            <p style="font-weight:700;font-size:.9375rem;margin-bottom:10px" id="qty-label">Quantité</p>
            <div class="qty" role="group" aria-labelledby="qty-label">
              <button type="button" data-step="-1" aria-label="Retirer un article">${icon("minus", 18)}</button>
              <input id="qty" name="qty" type="number" inputmode="numeric" min="1" max="10" value="1" aria-label="Quantité">
              <button type="button" data-step="1" aria-label="Ajouter un article">${icon("plus", 18)}</button>
            </div>
          </div>

          <div class="buy__cta">
            <button class="btn btn--dark btn--lg" type="submit">
              <span class="btn__row">${icon("bag", 19)} Commander maintenant</span>
              <span class="btn__sub">Paiement à la livraison</span>
            </button>
            <a class="btn btn--line" href="#" id="wa-ask" target="_blank" rel="noopener">${icon("chat", 18)} Une question ? WhatsApp</a>
          </div>

          <ul class="buy__assure">
            <li>${icon("truck", 20)} ${esc(CONFIG.deliveryText)}, en ${esc(CONFIG.deliveryTime)}</li>
            <li>${icon("cash", 20)} Vous payez en espèces à la réception</li>
            <li>${icon("shield", 20)} Commande confirmée par téléphone avant l'envoi</li>
          </ul>
          <button class="buy__share" type="button" id="share">${icon("share", 16)} Partager</button>
        </form>
      </div>
    </div>
  </section>`;

  // Info tabs
  const details = Object.entries(p.details || {}).map(([k, v]) => `<div><dt>${esc(k)} :</dt> <dd>${esc(v)}</dd></div>`).join("");
  $("#info").innerHTML = `
    <div role="tablist" aria-label="Informations">
      <button role="tab" type="button" id="t-desc" aria-controls="p-desc" aria-selected="true">Description</button>
      <button role="tab" type="button" id="t-ship" aria-controls="p-ship" aria-selected="false" tabindex="-1">Livraison &amp; retours</button>
    </div>
    <div role="tabpanel" id="p-desc" aria-labelledby="t-desc"><p>${esc(p.description)}</p><dl>${details}</dl></div>
    <div role="tabpanel" id="p-ship" aria-labelledby="t-ship" hidden>
      <p><strong>Livraison gratuite partout au Maroc</strong>, en ${esc(CONFIG.deliveryTime)} après la confirmation de votre commande par téléphone.</p>
      <p>Vous payez en espèces au livreur, à la réception de votre colis.</p>
      <p>Une taille ne vous va pas ? Vous pouvez demander un échange. Consultez notre <a class="link" href="/retours">politique de retours et d'échanges</a>.</p>
    </div>`;
  const tabs = $$("#info [role=tab]");
  const selectTab = (t) => tabs.forEach((x) => { const on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; $("#" + x.getAttribute("aria-controls")).hidden = !on; });
  tabs.forEach((t) => {
    t.addEventListener("click", () => selectTab(t));
    t.addEventListener("keydown", (e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const o = tabs[(tabs.indexOf(t) + 1) % 2]; o.focus(); selectTab(o); } });
  });

  // Related + why
  const related = PRODUCTS.filter((x) => x.slug !== p.slug && (x.category === p.category || x.category === "packs" || x.featured)).slice(0, 6);
  $("#more").innerHTML = related.map((x) => productCard(x)).join("");
  carousel($("#more"));
  $("#why").innerHTML = [
    ["cash", "Achetez sereinement", "Vous ne payez qu'à la réception de votre colis, en espèces."],
    ["heart", "Une équipe à votre écoute", "Nous vous appelons pour confirmer et répondons sur WhatsApp."],
    ["package", "Livraison rapide et offerte", `Votre commande arrive en ${CONFIG.deliveryTime}, partout au Maroc.`],
  ].map(([i, t, s]) => `<li>${icon(i, 32)}<h3>${t}</h3><p>${s}</p></li>`).join("");

  wireGallery(imgs);
  wireBuy(imgs);
}

function wireGallery(imgs) {
  const track = $("#track"), count = $("#count"), thumbs = $$("#thumbs button");
  const go = (i) => { i = (i + imgs.length) % imgs.length; track.scrollTo({ left: i * track.clientWidth }); };
  const current = () => Math.round(track.scrollLeft / track.clientWidth);
  $(".gallery__nav--prev").addEventListener("click", () => go(current() - 1));
  $(".gallery__nav--next").addEventListener("click", () => go(current() + 1));
  thumbs.forEach((b) => b.addEventListener("click", () => go(+b.dataset.i)));
  track.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") go(current() + 1); if (e.key === "ArrowLeft") go(current() - 1); });
  let raf;
  track.addEventListener("scroll", () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const i = current();
      count.textContent = `${i + 1} / ${imgs.length}`;
      thumbs.forEach((b) => b.setAttribute("aria-current", +b.dataset.i === i));
    });
  }, { passive: true });
  wireGallery.go = go;
}

function wireBuy(imgs) {
  const form = $("#buy"), qty = $("#qty");
  const state = () => ({
    size: form.elements.size.value,
    colorIndex: +form.elements.color.value,
    qty: Math.min(10, Math.max(1, parseInt(qty.value, 10) || 1)),
  });

  form.addEventListener("change", (e) => {
    const s = state();
    $("#size-label").textContent = s.size;
    $("#color-label").textContent = p.colors[s.colorIndex].name;
    if (e.target.name === "color") {
      const idx = imgs.findIndex((im) => im.color === s.colorIndex);
      if (idx >= 0) wireGallery.go(idx);
    }
    updateSticky();
  });
  form.addEventListener("click", (e) => {
    const b = e.target.closest("[data-step]");
    if (!b) return;
    qty.value = Math.min(10, Math.max(1, (parseInt(qty.value, 10) || 1) + +b.dataset.step));
    updateSticky();
  });
  qty.addEventListener("blur", () => { qty.value = state().qty; updateSticky(); });

  const item = () => {
    const s = state(), c = p.colors[s.colorIndex];
    const im = imgs.find((x) => x.color === s.colorIndex) || imgs[0];
    return { slug: p.slug, name: p.name, size: s.size, color: c.name, qty: s.qty, unitPrice: p.price, image: im.src };
  };
  const buy = () => openOrder([item()]);
  form.addEventListener("submit", (e) => { e.preventDefault(); buy(); });

  $("#wa-ask").href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(`Bonjour Silya, j'ai une question sur « ${p.name} » : ${location.href}`)}`;
  $("#share").addEventListener("click", async () => {
    const data = { title: p.name, text: `${p.name} chez Silya`, url: location.href };
    if (navigator.share) { try { await navigator.share(data); } catch { /* cancelled */ } return; }
    await navigator.clipboard?.writeText(location.href);
    $("#share").lastChild.textContent = " Lien copié";
  });

  // Sticky bar after the main button scrolls out of view
  const sticky = $("#sticky-buy");
  sticky.innerHTML = `<div class="sticky-buy__inner">
    <div class="sticky-buy__info"><img alt="" width="44" height="58"><p><strong>${esc(p.name)}</strong><span></span></p></div>
    <button class="btn btn--dark" type="button" tabindex="-1">${icon("bag", 18)} Commander · <span class="sticky-total"></span></button>
  </div>`;
  $("button", sticky).addEventListener("click", buy);
  function updateSticky() {
    const it = item();
    $("img", sticky).src = it.image;
    $(".sticky-buy__info span", sticky).textContent = `${it.size} / ${it.color} · ${it.qty} × ${price(p.price)}`;
    $(".sticky-total", sticky).textContent = price(it.qty * p.price);
  }
  updateSticky();
  const cta = $(".buy__cta .btn--dark");
  new IntersectionObserver(([en]) => {
    const show = !en.isIntersecting && en.boundingClientRect.top < 0;
    sticky.classList.toggle("is-visible", show);
    sticky.setAttribute("aria-hidden", !show);
    $("button", sticky).tabIndex = show ? 0 : -1;
    document.body.classList.toggle("has-sticky", show);
  }).observe(cta);
}
