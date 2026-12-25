// Home page: a general showcase of the store and its product.
// Ordering happens on the product page (CROP_TOP.url).
import { CROP_TOP as P, saving } from "../crop-top.js";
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
      ${P.offers.map((o) => `<li><strong>${o.pieces} pièces${saving(o) ? ` <small class="ofr__save">Économisez ${saving(o)} DH</small>` : ""}</strong><span>${price(o.price)}</span>${o.oldPrice ? `<s>${price(o.oldPrice)}</s>` : ""}</li>`).join("")}
    </ul>
    <ul class="spot__swatches" aria-label="${P.colors.length} couleurs">
      ${P.colors.map((c) => `<li title="${esc(c.name)}" style="background:${c.hex}"></li>`).join("")}
    </ul>
    <a class="btn btn--dark btn--lg" href="${P.url}">${icon("bag", 19)} Commander le crop top</a>
  </div>`;

// ── Phone hero: "glisse pour voir" bar ───────────────────────
// Drag the knob to the end to open the product page. A plain tap on the
// bar also opens it (it is a normal link, so keyboards work too).
const slide = $("#hero-slide");
if (slide) {
  const knob = $(".lhero__knob", slide);
  let startX = 0, x = 0, max = 0, dragging = false, moved = false;
  const set = (v) => { slide.style.setProperty("--x", `${v}px`); slide.style.setProperty("--fill", `${v + 56}px`); };
  knob.addEventListener("pointerdown", (e) => {
    dragging = true; moved = false; startX = e.clientX; x = 0;
    max = slide.clientWidth - knob.offsetWidth - 12;
    slide.classList.remove("is-back");
    knob.setPointerCapture(e.pointerId);
  });
  knob.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    x = Math.max(0, Math.min(max, e.clientX - startX));
    if (x > 4) moved = true;
    set(x);
  });
  const end = () => {
    if (!dragging) return;
    dragging = false;
    if (x >= max * 0.7) { set(max); location.href = slide.href; return; }
    slide.classList.add("is-back"); set(0);
  };
  knob.addEventListener("pointerup", end);
  knob.addEventListener("pointercancel", end);
  // A drag that didn't reach the end must not count as a tap
  slide.addEventListener("click", (e) => { if (moved) { e.preventDefault(); moved = false; } });
  slide.addEventListener("dragstart", (e) => e.preventDefault());
}

track("ViewContent", { content_name: P.name, content_ids: [P.slug], value: Math.min(...P.offers.map((o) => o.price)), currency: "MAD" });
