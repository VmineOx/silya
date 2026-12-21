import { CONFIG } from "../config.js";
import { CATEGORIES, PRODUCTS, productsIn, getProduct } from "../data.js";
import { $, esc, icon, price, productCard, coverImage, placeholder, productUrl, categoryUrl } from "../ui.js";
import { initLayout } from "../layout.js";

initLayout();

// Hero
const heroProduct = getProduct("ensemble-col-v-legging") || PRODUCTS[0];
$("#hero-img").src = coverImage(heroProduct);
$("#hero-note").innerHTML = `${icon("truck", 22)}<p><strong>Livraison gratuite</strong>en ${esc(CONFIG.deliveryTime)}</p>`;

// Perks
const perks = [
  ["truck", "Livraison gratuite", "partout au Maroc"],
  ["cash", "Paiement à la livraison", "vous payez à la réception"],
  ["clock", `Livrée en ${CONFIG.deliveryTime}`, "après confirmation"],
  ["chat", "Service client 24h/24", "une question ? écrivez-nous"],
];
$("#perks").innerHTML = perks.map(([i, t, s]) => `<li>${icon(i, 26)}<p><strong>${t}</strong><span>${s}</span></p></li>`).join("");

// Category tabs
const tabs = $("#cat-tabs"), panel = $("#cat-panel");
tabs.innerHTML = CATEGORIES.map((c, i) =>
  `<button class="tab" type="button" role="tab" id="tab-${c.slug}" aria-controls="cat-panel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-cat="${c.slug}">${esc(c.name)}</button>`).join("");
function showCat(slug) {
  const cat = CATEGORIES.find((c) => c.slug === slug);
  tabs.querySelectorAll(".tab").forEach((t) => { const on = t.dataset.cat === slug; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; });
  panel.setAttribute("aria-labelledby", `tab-${slug}`);
  const list = productsIn(slug).slice(0, 4);
  panel.innerHTML = `<div class="grid grid--4">${list.map((p) => productCard(p)).join("")}</div>
    <p class="tab-foot"><a class="link" href="${categoryUrl(slug)}">Voir tous les ${esc(cat.name.toLowerCase())}</a></p>`;
}
tabs.addEventListener("click", (e) => { const t = e.target.closest(".tab"); if (t) showCat(t.dataset.cat); });
tabs.addEventListener("keydown", (e) => {
  if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
  const all = [...tabs.querySelectorAll(".tab")], i = all.indexOf(document.activeElement);
  const next = all[(i + (e.key === "ArrowRight" ? 1 : -1) + all.length) % all.length];
  next.focus(); showCat(next.dataset.cat);
});
showCat(CATEGORIES[0].slug);

// Favorites & packs
$("#favorites").innerHTML = PRODUCTS.filter((p) => p.featured).slice(0, 4).map((p) => productCard(p)).join("");
$("#packs").innerHTML = productsIn("packs").slice(0, 3).map((p) => productCard(p)).join("");

// Maison & Sortie
const duo = [
  { label: "À la maison", sub: "Ensembles", href: categoryUrl("ensembles"), p: getProduct("ensemble-manches-courtes"), c: 2 },
  { label: "En sortie", sub: "Hauts", href: categoryUrl("hauts"), p: getProduct("tshirt-manches-longues-col-v"), c: 1 },
];
$("#duo").innerHTML = duo.map((d) => `
  <a class="duo__item" href="${d.href}">
    <div class="arch"><img src="${placeholder(d.p, d.c, 0)}" alt="" width="300" height="400" loading="lazy"></div>
    <p class="duo__label">${d.label}<small>${d.sub}</small></p>
  </a>`).join("");

// Spotlight pack
const sp = getProduct("pack-famille");
$("#spot").innerHTML = `
  <div class="spot__media"><img src="${coverImage(sp)}" alt="${esc(sp.name)}" width="600" height="450" loading="lazy"></div>
  <div class="spot__text">
    <p class="hero__eyebrow">Pack à partager</p>
    <h2 class="h2" id="spot-title">${esc(sp.name)}</h2>
    <p class="lead">${esc(sp.description)}</p>
    <ul class="checks">
      <li>${icon("check", 18)} ${esc(sp.details.Contenu)}</li>
      <li>${icon("check", 18)} Livraison gratuite et paiement à la réception</li>
    </ul>
    <p class="spot__price"><span class="price">${price(sp.price)}</span>${sp.oldPrice ? `<s class="price-old">${price(sp.oldPrice)}</s>` : ""}</p>
    <div><a class="btn btn--dark btn--lg" href="${productUrl(sp)}">Commander ce pack</a></div>
  </div>`;

// Instagram (placeholders until real posts)
$("#ig-handle").href = CONFIG.instagram;
const igProducts = PRODUCTS.slice(0, 6);
$("#insta").innerHTML = igProducts.map((p, i) =>
  `<a href="${CONFIG.instagram}" target="_blank" rel="noopener" aria-label="Voir notre Instagram"><img src="${placeholder(p, i % p.colors.length, i % 3)}" alt="" width="200" height="200" loading="lazy"></a>`).join("");
