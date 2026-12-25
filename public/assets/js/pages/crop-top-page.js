// Crop-top product page: gallery + order form on the page (offers, a color
// and size per piece, customer details, summary, delivery mode).
import { CONFIG } from "../config.js";
import { CROP_TOP as P, saving } from "../crop-top.js";
import { $, $$, esc, icon, price, track } from "../ui.js";
import { initLayout } from "../layout.js";
import { placeOrder, rules, CITIES, SEND_ERROR } from "../order.js";
import { renderSteps, renderFaq } from "../sections.js";

initLayout();
renderSteps();
renderFaq();

const imgs = [
  ...P.colors.map((c, i) => ({ src: c.image, alt: `${P.name}, couleur ${c.name}`, color: i })),
  ...P.extraImages,
];
const minOffer = P.offers.reduce((a, o) => (o.price < a.price ? o : a), P.offers[0]);
// Pieces keep their choices when the customer switches offer.
const state = { offer: 1 < P.offers.length ? 1 : 0, pieces: [] };
const offer = () => P.offers[state.offer];
// Every new piece starts on these (set in crop-top.js)
const DEFAULT_COLOR = Math.max(0, P.colors.findIndex((c) => c.name === P.defaultColor));
const DEFAULT_SIZE = P.sizes.includes(P.defaultSize) ? P.defaultSize : "";

$("#desc-intro").textContent = P.intro;
$("#specs").innerHTML = P.highlights.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");

// Solid icons for the customer fields (Material icons, Apache 2.0)
const SOLID = {
  user: "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z",
  phone: "M20.01 15.38c-1.23 0-2.42-.2-3.53-.56a.977.977 0 0 0-1.01.24l-1.57 1.97c-2.83-1.35-5.48-3.9-6.89-6.83l1.95-1.66c.27-.28.35-.67.24-1.02-.37-1.11-.56-2.3-.56-3.53 0-.54-.45-.99-.99-.99H4.19C3.65 3 3 3.24 3 3.99 3 13.28 10.73 21 20.01 21c.71 0 .99-.63.99-1.18v-3.45c0-.54-.45-.99-.99-.99z",
  pin: "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z",
};
const solidIcon = (name) => `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="${SOLID[name]}"/></svg>`;

const FIELDS = [
  ["name", "Nom et prénom", "user", "الاسم الكامل", 'autocomplete="name" maxlength="80" dir="auto"'],
  ["phone", "Téléphone", "phone", "الهاتف", 'type="tel" inputmode="tel" autocomplete="tel" maxlength="20" dir="auto"'],
  ["address", "Adresse", "pin", "العنوان", 'autocomplete="street-address" maxlength="250" dir="auto"'],
  ["city", "Ville", "pin", "المدينة", 'list="cities" autocomplete="address-level2" maxlength="60" dir="auto"'],
];

$("#pdp").innerHTML = `
<section class="pdp" aria-labelledby="p-title">
  <div class="container">
    <nav aria-label="Fil d'Ariane"><ol class="crumbs" style="justify-content:flex-start;margin:0">
      <li><a href="/">Accueil</a></li><li aria-current="page">Crop top manches longues</li>
    </ol></nav>
    <div class="pdp__grid">
      <div class="gallery">
        <div class="gallery__main">
          <div class="gallery__track" id="track" tabindex="0" aria-label="Photos du crop top">
            ${imgs.map((im, i) => `<img src="${im.src}" alt="${esc(im.alt)}" width="720" height="960" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>`).join("")}
          </div>
          <span class="gallery__count" id="count" aria-live="polite">1 / ${imgs.length}</span>
          <button class="gallery__nav gallery__nav--prev" type="button" aria-label="Photo précédente">${icon("chevron-left", 20)}</button>
          <button class="gallery__nav gallery__nav--next" type="button" aria-label="Photo suivante">${icon("chevron-right", 20)}</button>
        </div>
        <div class="gallery__thumbs gallery__thumbs--scroll" id="thumbs">
          ${imgs.map((im, i) => `<button type="button" aria-label="Afficher la photo ${i + 1}" aria-current="${i === 0}" data-i="${i}"><img src="${im.src}" alt="" width="120" height="160" loading="lazy"></button>`).join("")}
        </div>
      </div>

      <div class="buy buy--form">
        <span class="badge">Nouveau · 6 couleurs</span>
        <h1 id="p-title">${esc(P.name)}</h1>
        <p class="buy__price"><span class="price">Dès ${price(minOffer.price)}</span>${minOffer.oldPrice ? `<s class="price-old"><span class="sr-only">au lieu de </span>${price(minOffer.oldPrice)}</s>` : ""}</p>

        <form class="cod" id="cod" novalidate>
          <fieldset class="cod__offers">
            <legend class="cod__h">Choisissez votre offre</legend>
            ${P.offers.map((o, i) => `
            <div class="ofr" data-i="${i}">
              <label class="ofr__head">
                <input type="radio" name="offer" value="${i}" ${i === state.offer ? "checked" : ""}>
                <img src="${o.image}" alt="" width="52" height="52">
                <span class="ofr__title">${esc(o.title)}${saving(o) ? `<small class="ofr__save">Économisez ${saving(o)} DH</small>` : ""}</span>
                <span class="ofr__price">${o.oldPrice ? `<s><span class="sr-only">au lieu de </span>${price(o.oldPrice)}</s>` : ""}<strong>${price(o.price)}</strong></span>
              </label>
              <div class="ofr__body" id="ofr-body-${i}"></div>
            </div>`).join("")}
            <p class="field__error" id="e-pieces" role="alert"></p>
          </fieldset>

          <div class="form-alert" id="cod-alert" role="alert" tabindex="-1" hidden></div>

          <div class="cod__fields">
            ${FIELDS.map(([n, label, ic, ph, attrs]) => `
            <div class="cfield">
              <label for="f-${n}">${label} <span class="req" aria-hidden="true">*</span></label>
              <div class="cfield__box">
                <span class="cfield__icon">${solidIcon(ic)}</span>
                <input id="f-${n}" name="${n}" placeholder="${ph}" required aria-describedby="e-${n}" ${attrs}>
              </div>
              <p class="field__error" id="e-${n}"></p>
            </div>`).join("")}
            <datalist id="cities">${CITIES.map((c) => `<option value="${c}"></option>`).join("")}</datalist>
          </div>
          <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">

          <div class="cod__sum" id="cod-sum"></div>

          <fieldset class="cod__ship">
            <legend class="cod__h">Mode de livraison</legend>
            <label class="cod__shipopt"><input type="radio" name="ship" value="free" checked> <span>Livraison gratuite · ${esc(CONFIG.deliveryTime)}</span> <strong>Gratuit</strong></label>
          </fieldset>

          <button class="btn btn--buy btn--lg btn--block" type="submit" id="cod-submit"></button>
          <p class="cod__cash">${icon("cash", 18)} Vous payez en espèces à la réception. Rien à payer maintenant.</p>
          <p class="order__legal">En commandant, vous acceptez nos <a href="/conditions" target="_blank">conditions générales de vente</a>.</p>
        </form>
      </div>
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
      if (on) b.parentElement.scrollTo({ left: b.offsetLeft - b.parentElement.offsetLeft - 8, behavior: "smooth" });
    });
  });
}, { passive: true });

// ── Offers + pieces ──────────────────────────────────────────
const form = $("#cod"), errPieces = $("#e-pieces");

function renderOffer() {
  const o = offer();
  while (state.pieces.length < o.pieces) state.pieces.push({ color: DEFAULT_COLOR, size: DEFAULT_SIZE });
  $$(".ofr").forEach((el) => {
    const i = +el.dataset.i, on = i === state.offer, body = $(".ofr__body", el);
    el.classList.toggle("is-on", on);
    // "Couleur / Taille" shown once above the rows; each select keeps its own hidden label
    body.innerHTML = on ? `<div class="ofr__labels" aria-hidden="true"><span></span><span>Couleur</span><span>Taille</span></div>` + state.pieces.slice(0, o.pieces).map((pc, k) => `
      <div class="ofr__row">
        <span class="ofr__n" aria-hidden="true">${k + 1}.</span>
        <div class="ofr__field">
          <label class="sr-only" for="pc-${k}">Couleur de la pièce ${k + 1}</label>
          <div class="select"><select id="pc-${k}" data-k="${k}" data-f="color">
            ${P.colors.map((c, ci) => `<option value="${ci}" ${ci === pc.color ? "selected" : ""}>${esc(c.name)}</option>`).join("")}
          </select>${icon("chevron-down", 16)}</div>
        </div>
        <div class="ofr__field">
          <label class="sr-only" for="ps-${k}">Taille de la pièce ${k + 1}</label>
          <div class="select"><select id="ps-${k}" data-k="${k}" data-f="size" aria-invalid="false">
            <option value="">Choisir</option>
            ${P.sizes.map((s) => `<option ${s === pc.size ? "selected" : ""}>${s}</option>`).join("")}
          </select>${icon("chevron-down", 16)}</div>
        </div>
      </div>`).join("") : "";
  });
  errPieces.textContent = "";
  renderSummary();
}

function renderSummary() {
  const o = offer(), sub = o.oldPrice || o.price, off = sub - o.price;
  $("#cod-sum").innerHTML = `
    <div><span>Sous-total</span><span>${price(sub)}</span></div>
    <div><span>Livraison</span><strong>Gratuit</strong></div>
    ${off ? `<div><span>Réductions ${icon("tag", 16)}</span><span class="cod__off">− ${price(off)}</span></div>` : ""}
    <div class="cod__total"><span>Total</span><span>${price(o.price)}</span></div>`;
  setButton(false);
  updateSticky();
}

function setButton(loading) {
  const b = $("#cod-submit");
  b.disabled = loading;
  b.innerHTML = loading
    ? `<span class="spinner" aria-hidden="true"></span> Envoi de la commande…`
    : `${icon("bag", 20)} Achetez maintenant · ${price(offer().price)}`;
}

form.addEventListener("change", (e) => {
  const t = e.target;
  if (t.name === "offer") {
    state.offer = +t.value;
    renderOffer();
    track("CustomizeProduct", { content_name: offer().title, content_ids: [P.slug], num_items: offer().pieces, value: offer().price, currency: "MAD" });
  } else if (t.dataset.f === "color") {
    state.pieces[+t.dataset.k].color = +t.value;
    go(+t.value);
  } else if (t.dataset.f === "size") {
    state.pieces[+t.dataset.k].size = t.value;
    if (t.value) t.setAttribute("aria-invalid", "false");
    if (!missingSizes().length) errPieces.textContent = "";
  }
});

const missingSizes = () => state.pieces.slice(0, offer().pieces).map((p, k) => (p.size ? -1 : k)).filter((k) => k >= 0);

// ── Customer fields ──────────────────────────────────────────
function validateField(n) {
  const el = form.elements[n], msg = rules[n](el.value.trim());
  el.setAttribute("aria-invalid", msg ? "true" : "false");
  $("#e-" + n).textContent = msg;
  return !msg;
}
FIELDS.forEach(([n]) => {
  const el = form.elements[n];
  el.addEventListener("blur", () => { if (el.value.trim()) validateField(n); });
  el.addEventListener("input", () => { if (el.getAttribute("aria-invalid") === "true") validateField(n); });
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (form.elements.website.value) return; // bot
  const alertBox = $("#cod-alert");

  const missing = missingSizes();
  missing.forEach((k) => $(`#ps-${k}`).setAttribute("aria-invalid", "true"));
  errPieces.textContent = missing.length
    ? `Choisissez la taille de la pièce ${missing.map((k) => k + 1).join(", ")}.` : "";
  const invalid = FIELDS.map(([n]) => n).filter((n) => !validateField(n));

  if (missing.length || invalid.length) {
    const n = missing.length + invalid.length;
    alertBox.hidden = false;
    alertBox.textContent = n === 1 ? "Un champ est à corriger avant d'envoyer la commande." : `${n} champs sont à corriger avant d'envoyer la commande.`;
    (missing.length ? $(`#ps-${missing[0]}`) : form.elements[invalid[0]]).focus();
    return;
  }
  alertBox.hidden = true;

  const o = offer(), unit = o.price / o.pieces, merged = new Map();
  state.pieces.slice(0, o.pieces).forEach((p) => {
    const c = P.colors[p.color], key = `${c.name}|${p.size}`;
    const it = merged.get(key) || { slug: P.slug, name: P.name, size: p.size, color: c.name, qty: 0, unitPrice: unit, image: c.image };
    it.qty += 1;
    merged.set(key, it);
  });

  setButton(true);
  try {
    await placeOrder({
      customer: { name: form.elements.name.value, phone: form.elements.phone.value, city: form.elements.city.value, address: form.elements.address.value },
      items: [...merged.values()], total: o.price, offer: `Offre ${o.pieces} pièces`,
    });
  } catch {
    setButton(false);
    alertBox.hidden = false;
    alertBox.innerHTML = SEND_ERROR;
    alertBox.focus();
  }
});

// Count the start of a checkout once, when the customer first types their details
form.addEventListener("focusin", (e) => {
  if (e.target.closest(".cfield") && !form.dataset.started) {
    form.dataset.started = "1";
    track("InitiateCheckout", { content_name: offer().title, content_ids: [P.slug], num_items: offer().pieces, value: offer().price, currency: "MAD" });
  }
});

// ── Sticky bar: brings the customer back to the form ─────────
const sticky = $("#sticky-buy");
sticky.innerHTML = `<div class="sticky-buy__inner">
  <div class="sticky-buy__info"><img src="${P.colors[0].image}" alt="" width="44" height="58"><p><strong>${esc(P.name)}</strong><span></span></p></div>
  <button class="btn btn--buy" type="button" tabindex="-1">${icon("bag", 18)} Commander · <span class="sticky-total"></span></button>
</div>`;
$("button", sticky).addEventListener("click", () => {
  $(".cod__offers").scrollIntoView({ behavior: "smooth", block: "start" });
});
function updateSticky() {
  $(".sticky-buy__info span", sticky).textContent = `${offer().title} · livraison gratuite`;
  $(".sticky-total", sticky).textContent = price(offer().price);
}
new IntersectionObserver(([en]) => {
  const show = !en.isIntersecting;
  sticky.classList.toggle("is-visible", show);
  sticky.setAttribute("aria-hidden", !show);
  $("button", sticky).tabIndex = show ? 0 : -1;
  document.body.classList.toggle("has-sticky", show);
}).observe(form);

renderOffer();
track("ViewContent", { content_name: P.name, content_ids: [P.slug], value: minOffer.price, currency: "MAD" });
