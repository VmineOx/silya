// Home page of the single-product store: the long-sleeve crop top.
import { CONFIG, whatsappLink } from "../config.js";
import { CROP_TOP as P } from "../crop-top.js";
import { $, $$, esc, icon, price, track } from "../ui.js";
import { initLayout } from "../layout.js";
import { openOrder } from "../order.js";

initLayout();

const imgs = [
  ...P.colors.map((c, i) => ({ src: c.image, alt: `${P.name}, couleur ${c.name}`, color: i })),
  ...P.extraImages,
];
const state = { offer: 0, pieces: [], lastSize: "" };

// ── Static sections ──────────────────────────────────────────
$("#perks").innerHTML = [
  ["truck", "Livraison gratuite", "partout au Maroc"],
  ["cash", "Paiement à la livraison", "vous payez à la réception"],
  ["clock", `Livrée en ${CONFIG.deliveryTime}`, "après confirmation"],
  ["chat", "Assistance WhatsApp", "une question ? écrivez-nous"],
].map(([i, t, s]) => `<li>${icon(i, 26)}<p><strong>${t}</strong><span>${s}</span></p></li>`).join("");

$("#color-list").innerHTML = P.colors.map((c) =>
  `<li><span class="dot" style="background:${c.hex}" aria-hidden="true"></span>${esc(c.name)}</li>`).join("");

$("#steps").innerHTML = [
  ["bag", "Composez votre pack", "Choisissez 3, 5 ou 8 pièces, puis la couleur et la taille de chacune."],
  ["phone", "Nous vous appelons", "Notre équipe confirme avec vous la commande et l'adresse de livraison."],
  ["cash", "Recevez et payez", `Livraison gratuite en ${CONFIG.deliveryTime}. Vous payez en espèces au livreur.`],
].map(([i, t, s]) => `<li>${icon(i, 28)}<div><h3>${t}</h3><p>${s}</p></div></li>`).join("");

const faq = [
  ["Comment se passe le paiement ?", "Vous payez en espèces au livreur, au moment où vous recevez votre colis. Vous ne payez rien en ligne."],
  ["Combien coûte la livraison ?", `Rien : la livraison est gratuite partout au Maroc. Votre colis arrive en ${CONFIG.deliveryTime} après la confirmation de votre commande.`],
  ["Puis-je mélanger les couleurs et les tailles ?", "Oui. Dans votre pack, vous choisissez la couleur et la taille de chaque pièce, une par une."],
  ["Quelle taille choisir ?", `Prenez votre taille habituelle : le tissu élastique s'adapte à la silhouette. Un doute ? <a class="link" href="${whatsappLink("Bonjour Silya, j'hésite sur la taille du crop top.")}" target="_blank" rel="noopener">Écrivez-nous sur WhatsApp</a>.`],
  ["Puis-je commander une seule pièce ?", "Le crop top est vendu en packs de 3, 5 ou 8 pièces. Plus le pack est grand, plus le prix par pièce baisse."],
  ["Et si la taille ne me va pas ?", `Vous avez 7 jours après la réception pour demander un échange de taille ou de couleur. Voir notre <a class="link" href="/retours">politique de retours et d'échanges</a>.`],
];
$("#faq").innerHTML = faq.map(([q, a]) =>
  `<details><summary>${q}${icon("chevron-down", 20)}</summary><p>${a}</p></details>`).join("");

// ── Product + buy box ────────────────────────────────────────
const offer = () => P.offers[state.offer];
const perPiece = (o) => o.price / o.pieces;

$("#pdp").innerHTML = `
<section class="pdp" id="commander" aria-labelledby="buy-title">
  <div class="container">
    <div class="pdp__grid">
      <div class="gallery">
        <div class="gallery__main">
          <div class="gallery__track" id="track" tabindex="0" aria-label="Photos du crop top">
            ${imgs.map((im, i) => `<img src="${im.src}" alt="${esc(im.alt)}" width="720" height="960" ${i ? 'loading="lazy"' : ""}>`).join("")}
          </div>
          <span class="gallery__count" id="count" aria-live="polite">1 / ${imgs.length}</span>
          <button class="gallery__nav gallery__nav--prev" type="button" aria-label="Photo précédente">${icon("chevron-left", 20)}</button>
          <button class="gallery__nav gallery__nav--next" type="button" aria-label="Photo suivante">${icon("chevron-right", 20)}</button>
        </div>
        <div class="gallery__thumbs gallery__thumbs--scroll" id="thumbs">
          ${imgs.map((im, i) => `<button type="button" aria-label="Afficher la photo ${i + 1}" aria-current="${i === 0}" data-i="${i}"><img src="${im.src}" alt="" width="120" height="160" loading="lazy"></button>`).join("")}
        </div>
      </div>

      <form class="buy" id="buy" novalidate>
        <span class="badge">Nouveau</span>
        <h2 class="buy__title" id="buy-title">${esc(P.name)}</h2>
        <p class="buy__price" id="buy-price"></p>

        <fieldset class="opt">
          <legend>1. Choisissez votre pack</legend>
          <div class="offers">
            ${P.offers.map((o, i) => `
            <label class="offer">
              <input type="radio" name="offer" value="${i}" ${i === state.offer ? "checked" : ""}>
              <span class="offer__box">
                ${o.tag ? `<span class="offer__tag">${esc(o.tag)}</span>` : ""}
                <img src="${o.image}" alt="" width="56" height="56" loading="lazy">
                <span class="offer__txt"><strong>${o.pieces} pièces</strong><small>${perPiece(o)} DH / pièce</small></span>
                <span class="offer__price"><strong class="price">${price(o.price)}</strong>${o.oldPrice ? `<s class="price-old"><span class="sr-only">au lieu de </span>${price(o.oldPrice)}</s>` : ""}</span>
              </span>
            </label>`).join("")}
          </div>
        </fieldset>

        <div class="opt">
          <p class="opt__label" id="pieces-label">2. Couleur et taille de chaque pièce</p>
          <div class="allsize" role="group" aria-label="Même taille pour toutes les pièces">
            <span>Même taille pour toutes :</span>
            ${P.sizes.map((s) => `<button type="button" class="allsize__btn" data-size="${s}" aria-pressed="false">${s}</button>`).join("")}
          </div>
          <ol class="pieces" id="pieces" aria-labelledby="pieces-label"></ol>
          <p class="field__error" id="e-pieces" role="alert"></p>
        </div>

        <div class="buy__cta">
          <button class="btn btn--dark btn--lg" type="submit">
            <span class="btn__row">${icon("bag", 19)} Commander · <span id="cta-total"></span></span>
            <span class="btn__sub">Paiement à la livraison</span>
          </button>
          <a class="btn btn--line" href="${whatsappLink(`Bonjour Silya, j'ai une question sur le ${P.name}.`)}" target="_blank" rel="noopener">${icon("chat", 18)} Une question ? WhatsApp</a>
        </div>

        <ul class="buy__assure">
          <li>${icon("truck", 20)} ${esc(CONFIG.deliveryText)}, en ${esc(CONFIG.deliveryTime)}</li>
          <li>${icon("cash", 20)} Vous payez en espèces à la réception</li>
          <li>${icon("shield", 20)} Commande confirmée par téléphone avant l'envoi</li>
        </ul>

        <div class="buy__desc">
          <p>${esc(P.intro)}</p>
          <dl>${P.highlights.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
        </div>
      </form>
    </div>
  </div>
</section>`;

// ── Gallery ──────────────────────────────────────────────────
const trackEl = $("#track"), count = $("#count"), thumbs = $$("#thumbs button");
const current = () => Math.round(trackEl.scrollLeft / trackEl.clientWidth);
const go = (i) => { i = (i + imgs.length) % imgs.length; trackEl.scrollTo({ left: i * trackEl.clientWidth }); };
$(".gallery__nav--prev").addEventListener("click", () => go(current() - 1));
$(".gallery__nav--next").addEventListener("click", () => go(current() + 1));
thumbs.forEach((b) => b.addEventListener("click", () => go(+b.dataset.i)));
trackEl.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") go(current() + 1); if (e.key === "ArrowLeft") go(current() - 1); });
let raf;
trackEl.addEventListener("scroll", () => {
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(() => {
    const i = current();
    count.textContent = `${i + 1} / ${imgs.length}`;
    thumbs.forEach((b) => {
      const on = +b.dataset.i === i;
      b.setAttribute("aria-current", on);
      if (on) b.scrollIntoView({ block: "nearest", inline: "nearest" });
    });
  });
}, { passive: true });

// ── Pieces (one color + size per piece) ──────────────────────
const form = $("#buy"), piecesEl = $("#pieces"), err = $("#e-pieces");

function syncPieces() {
  const n = offer().pieces;
  while (state.pieces.length < n) state.pieces.push({ color: state.pieces.length % P.colors.length, size: state.lastSize });
  state.pieces.length = n;
}

function renderPieces() {
  piecesEl.innerHTML = state.pieces.map((pc, i) => `
    <li class="piece">
      <span class="piece__n" aria-hidden="true">${i + 1}</span>
      <fieldset class="piece__colors">
        <legend class="sr-only">Couleur de la pièce ${i + 1}</legend>
        ${P.colors.map((c, ci) => `<label class="swatch swatch--sm" title="${esc(c.name)}"><input type="radio" name="c${i}" value="${ci}" ${ci === pc.color ? "checked" : ""} aria-label="${esc(c.name)}"><span style="background:${c.hex}"></span></label>`).join("")}
        <span class="piece__cname">${esc(P.colors[pc.color].name)}</span>
      </fieldset>
      <div class="select piece__size">
        <label class="sr-only" for="s${i}">Taille de la pièce ${i + 1}</label>
        <select id="s${i}" data-i="${i}" ${pc.size ? "" : 'aria-invalid="false"'}>
          <option value="">Taille</option>
          ${P.sizes.map((s) => `<option ${s === pc.size ? "selected" : ""}>${s}</option>`).join("")}
        </select>
        ${icon("chevron-down", 16)}
      </div>
    </li>`).join("");
}

function renderPrice() {
  const o = offer();
  $("#buy-price").innerHTML = `<span class="price">${price(o.price)}</span>${o.oldPrice ? `<s class="price-old"><span class="sr-only">au lieu de </span>${price(o.oldPrice)}</s><span class="save">Économisez ${o.oldPrice - o.price} DH</span>` : ""}<small>pour ${o.pieces} pièces</small>`;
  $("#cta-total").textContent = price(o.price);
  updateSticky();
}

function refreshAllSize() {
  const sizes = new Set(state.pieces.map((p) => p.size));
  const only = sizes.size === 1 ? [...sizes][0] : "";
  $$(".allsize__btn").forEach((b) => b.setAttribute("aria-pressed", b.dataset.size === only));
}

form.addEventListener("change", (e) => {
  const t = e.target;
  if (t.name === "offer") {
    state.offer = +t.value;
    syncPieces(); renderPieces(); renderPrice(); refreshAllSize();
    track("CustomizeProduct", { content_name: `Pack ${offer().pieces}`, value: offer().price, currency: "MAD" });
  } else if (/^c\d+$/.test(t.name)) {
    const i = +t.name.slice(1);
    state.pieces[i].color = +t.value;
    t.closest(".piece").querySelector(".piece__cname").textContent = P.colors[+t.value].name;
    go(+t.value);
    updateSticky();
  } else if (t.matches(".piece__size select")) {
    state.pieces[+t.dataset.i].size = t.value;
    state.lastSize = t.value || state.lastSize;
    if (t.value) t.removeAttribute("aria-invalid");
    if (!missing().length) err.textContent = "";
    refreshAllSize();
  }
});

$$(".allsize__btn").forEach((b) => b.addEventListener("click", () => {
  state.lastSize = b.dataset.size;
  state.pieces.forEach((p) => { p.size = b.dataset.size; });
  renderPieces(); refreshAllSize();
  err.textContent = "";
}));

const missing = () => state.pieces.map((p, i) => (p.size ? -1 : i)).filter((i) => i >= 0);

function validate() {
  const m = missing();
  $$(".piece__size select").forEach((s, i) => s.setAttribute("aria-invalid", m.includes(i) ? "true" : "false"));
  if (!m.length) { err.textContent = ""; return true; }
  err.textContent = m.length === state.pieces.length
    ? "Choisissez une taille pour vos pièces (ou utilisez « Même taille pour toutes »)."
    : `Choisissez la taille de la pièce ${m.map((i) => i + 1).join(", ")}.`;
  return false;
}

function buy() {
  if (!validate()) {
    $("#pieces-label").scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => $(`#s${missing()[0]}`)?.focus({ preventScroll: true }), 400);
    return;
  }
  const o = offer(), unit = perPiece(o);
  const merged = new Map();
  state.pieces.forEach((p) => {
    const c = P.colors[p.color], key = `${c.name}|${p.size}`;
    const it = merged.get(key) || { slug: P.slug, name: P.name, size: p.size, color: c.name, qty: 0, unitPrice: unit, image: c.image };
    it.qty += 1;
    merged.set(key, it);
  });
  openOrder([...merged.values()], { offer: `Pack ${o.pieces} pièces`, total: o.price, oldTotal: o.oldPrice, image: o.image });
}
form.addEventListener("submit", (e) => { e.preventDefault(); buy(); });

// ── Sticky bar ───────────────────────────────────────────────
const sticky = $("#sticky-buy");
sticky.innerHTML = `<div class="sticky-buy__inner">
  <div class="sticky-buy__info"><img alt="" width="44" height="58"><p><strong>${esc(P.name)}</strong><span></span></p></div>
  <button class="btn btn--dark" type="button" tabindex="-1">${icon("bag", 18)} Commander · <span class="sticky-total"></span></button>
</div>`;
$("button", sticky).addEventListener("click", buy);
function updateSticky() {
  const o = offer();
  $("img", sticky).src = P.colors[state.pieces[0]?.color ?? 0].image;
  $(".sticky-buy__info span", sticky).textContent = `Pack ${o.pieces} pièces · livraison gratuite`;
  $(".sticky-total", sticky).textContent = price(o.price);
}
const cta = $(".buy__cta .btn--dark"), hero = $(".lhero");
let ctaOut = false, heroOut = false;
const toggleSticky = () => {
  const show = ctaOut && heroOut;
  sticky.classList.toggle("is-visible", show);
  sticky.setAttribute("aria-hidden", !show);
  $("button", sticky).tabIndex = show ? 0 : -1;
  document.body.classList.toggle("has-sticky", show);
};
new IntersectionObserver(([en]) => { ctaOut = !en.isIntersecting; toggleSticky(); }).observe(cta);
new IntersectionObserver(([en]) => { heroOut = !en.isIntersecting; toggleSticky(); }).observe(hero);

// ── Start ────────────────────────────────────────────────────
syncPieces(); renderPieces(); renderPrice();
track("ViewContent", { content_name: P.name, content_ids: [P.slug], value: P.offers[0].price, currency: "MAD" });
