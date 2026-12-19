import { CATEGORIES, PRODUCTS, getCategory } from "../data.js";
import { $, esc, productCard, categoryUrl, carousel } from "../ui.js";
import { initLayout } from "../layout.js";

initLayout();

// /collections/<slug>  (or ?c=<slug>)
const slug = location.pathname.split("/").filter(Boolean)[1] || new URLSearchParams(location.search).get("c") || "tout";
const cat = getCategory(slug);
const title = cat ? cat.name : "Tous les produits";
document.title = `${title} | Silya`;
$("#col-title").textContent = title;
$("#col-crumb").textContent = title;
$("#col-intro").textContent = cat ? cat.intro : "Toutes nos pièces, livrées gratuitement partout au Maroc.";
$(".page-title").classList.remove("is-pending");

const tabList = [{ slug: "tout", name: "Tout" }, ...CATEGORIES];
$("#col-tabs").innerHTML = tabList.map((c) =>
  `<a class="tab" href="${categoryUrl(c.slug)}" ${c.slug === (cat ? cat.slug : "tout") ? 'aria-current="page"' : ""}>${esc(c.name)}</a>`).join("");

const base = cat ? PRODUCTS.filter((p) => p.category === cat.slug) : PRODUCTS;
const grid = $("#grid"), sortSel = $("#sort");

// Column toggle (mobile: 1/2, desktop: 2/3/4)
const colSvg = (n) => `<svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<rect x="${i * (18 / n) + 0.5}" y="1" width="${18 / n - 2}" height="16" rx="1"/>`).join("")}</svg>`;
const colOpts = [[1, "mob"], [2, "mob"], [2, "desk"], [3, "desk"], [4, "desk"]];
const isDesk = () => matchMedia("(min-width: 768px)").matches;
let cols = isDesk() ? 4 : 2;
function renderCols() {
  $("#cols").innerHTML = colOpts.map(([n, where]) =>
    `<button type="button" class="${where}" data-cols="${n}" aria-pressed="${n === cols && (where === "desk") === isDesk()}" aria-label="${n} colonne${n > 1 ? "s" : ""}">${colSvg(n)}</button>`).join("");
  grid.dataset.cols = cols;
}
$("#cols").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; cols = +b.dataset.cols; renderCols(); });
matchMedia("(min-width: 768px)").addEventListener("change", () => { cols = isDesk() ? 4 : 2; renderCols(); });

function render() {
  const list = [...base];
  const s = sortSel.value;
  if (s === "price-asc") list.sort((a, b) => a.price - b.price);
  if (s === "price-desc") list.sort((a, b) => b.price - a.price);
  if (s === "new") list.sort((a, b) => (b.badge === "Nouveau") - (a.badge === "Nouveau"));
  grid.innerHTML = list.length
    ? list.map((p, i) => productCard(p, { eager: i < 4 })).join("")
    : `<p class="empty">Cette catégorie arrive bientôt. <a class="link" href="/collections/tout">Voir tous les produits</a></p>`;
  $("#count").textContent = `${list.length} produit${list.length > 1 ? "s" : ""}`;
}
sortSel.addEventListener("change", render);
renderCols();
render();

// Frequently bought
const also = PRODUCTS.filter((p) => p.featured && p.category !== cat?.slug).concat(PRODUCTS.filter((p) => p.category === "packs")).filter((p, i, a) => a.indexOf(p) === i).slice(0, 6);
$("#also").innerHTML = also.map((p) => productCard(p)).join("");
carousel($("#also"));
