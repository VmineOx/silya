// Home page: a general showcase of the store and its product.
// Ordering happens on the product page (CROP_TOP.url).
import { CROP_TOP as P } from "../crop-top.js";
import { $, esc, icon, price, track } from "../ui.js";
import { initLayout } from "../layout.js";
import { renderPerks, renderColorList, renderSteps, renderFaq } from "../sections.js";

initLayout();
renderPerks();
renderColorList();
renderSteps();
renderFaq();

const min = P.offers.reduce((a, o) => (o.price < a.price ? o : a), P.offers[0]);

$("#spot").innerHTML = `
  <a class="spot__media" href="${P.url}" tabindex="-1" aria-hidden="true">
    <img src="${P.colors[0].image}" alt="" width="720" height="960" loading="lazy">
  </a>
  <div class="spot__text">
    <p class="hero__eyebrow">Notre pièce phare</p>
    <h2 class="h2" id="spot-title">${esc(P.name)}</h2>
    <p class="spot__price"><span class="price">Dès ${price(min.price)}</span>${min.oldPrice ? `<s class="price-old">${price(min.oldPrice)}</s>` : ""}<span class="muted">les ${min.pieces} pièces</span></p>
    <p class="lead">${esc(P.intro)}</p>
    <ul class="spot__offers">
      ${P.offers.map((o) => `<li><strong>${o.pieces} pièces</strong><span>${price(o.price)}</span>${o.oldPrice ? `<s>${price(o.oldPrice)}</s>` : ""}</li>`).join("")}
    </ul>
    <ul class="spot__swatches" aria-label="${P.colors.length} couleurs">
      ${P.colors.map((c) => `<li title="${esc(c.name)}" style="background:${c.hex}"></li>`).join("")}
    </ul>
    <a class="btn btn--dark btn--lg" href="${P.url}">${icon("bag", 19)} Commander le crop top</a>
  </div>`;

track("ViewContent", { content_name: "Accueil" });
