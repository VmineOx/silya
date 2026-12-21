// Shared header, mobile menu, search and footer for every page.
import { CONFIG, whatsappLink } from "./config.js";
import { CATEGORIES, PRODUCTS } from "./data.js";
import { CROP_TOP } from "./crop-top.js";
import { $, $$, esc, icon, price, productUrl, categoryUrl, coverImage, track } from "./ui.js";
import { sendToSheet } from "./api.js";

const path = location.pathname.replace(/\/+$/, "") || "/";

const logo = (cls = "") => `<a class="logo ${cls}" href="/" aria-label="Silya, accueil"><span>SILYA</span></a>`;

// Single-product mode: the product page, then sections of the home page.
const SINGLE_LINKS = [["/", "Accueil"], [CROP_TOP.url, "Le crop top"], ["/livraison", "Livraison"], ["/#questions", "Questions fréquentes"], ["/contact", "Contact"]];

function header() {
  const single = CONFIG.singleProduct;
  const nav = single
    ? SINGLE_LINKS.map(([href, name]) => `<li><a href="${href}" ${path === href ? 'aria-current="page"' : ""}>${esc(name)}</a></li>`).join("")
    : CATEGORIES.map((c) => {
      const href = categoryUrl(c.slug);
      return `<li><a href="${href}" ${path === href ? 'aria-current="page"' : ""}>${esc(c.name)}</a></li>`;
    }).join("");
  const drawerNav = single
    ? [...SINGLE_LINKS.slice(0, 3), ["/retours", "Retours et échanges"], ...SINGLE_LINKS.slice(3)].map(([href, name]) => `<li><a href="${href}">${esc(name)}</a></li>`).join("")
    : `<li><a href="/collections/tout">Tous les produits</a></li>
      ${CATEGORIES.map((c) => `<li><a href="${categoryUrl(c.slug)}">${esc(c.name)}</a></li>`).join("")}`;
  return `
  <div class="topbar"><p>${icon("truck", 15)} ${esc(CONFIG.deliveryText)}<span class="topbar__more"> · Paiement à la livraison</span></p></div>
  <div class="header__inner container">
    <button class="icon-btn header__burger" type="button" aria-label="Ouvrir le menu" aria-controls="drawer" aria-expanded="false">${icon("menu", 22)}</button>
    ${logo("header__logo")}
    <nav class="header__nav" aria-label="${single ? "Menu" : "Catégories"}"><ul>${nav}</ul></nav>
    <div class="header__actions">
      ${single ? "" : `<button class="icon-btn" type="button" data-open-search aria-label="Rechercher un produit">${icon("search", 21)}</button>`}
      <a class="icon-btn header__wa" href="${whatsappLink("Bonjour Silya, j'ai une question.")}" target="_blank" rel="noopener" aria-label="Nous écrire sur WhatsApp">${icon("chat", 21)}</a>
    </div>
  </div>

  <dialog class="drawer" id="drawer" aria-label="Menu">
    <div class="drawer__head">
      <button class="icon-btn" type="button" data-close aria-label="Fermer le menu">${icon("x", 22)}</button>
      ${logo()}
      <span class="icon-btn" aria-hidden="true"></span>
    </div>
    <nav aria-label="Menu"><ul class="drawer__nav">
      ${drawerNav}
    </ul></nav>
    <div class="drawer__foot">
      <p class="drawer__label">Besoin d'aide ?</p>
      <a class="btn btn--dark btn--block" href="${whatsappLink("Bonjour Silya, j'ai une question.")}" target="_blank" rel="noopener">${icon("chat", 18)} Nous écrire sur WhatsApp</a>
      <a class="btn btn--line btn--block" href="tel:${CONFIG.phone.replace(/\s/g, "")}">${icon("phone", 18)} ${esc(CONFIG.phone)}</a>
    </div>
  </dialog>
  ${single ? "" : `
  <dialog class="search" id="search" aria-label="Recherche">
    <div class="search__box container">
      <label class="sr-only" for="search-input">Rechercher un produit</label>
      ${icon("search", 20)}
      <input id="search-input" type="search" placeholder="Rechercher un produit" autocomplete="off">
      <button class="icon-btn" type="button" data-close aria-label="Fermer la recherche">${icon("x", 22)}</button>
    </div>
    <div class="container"><ul class="search__results" id="search-results" aria-live="polite"></ul></div>
  </dialog>`}`;
}

function footer() {
  return `
  <div class="container footer__grid">
    <section class="footer__about">
      <h2 class="footer__h">À propos de Silya</h2>
      <p><strong>Silya crée les essentiels féminins du quotidien.</strong></p>
      <p>${CONFIG.singleProduct ? "Notre crop top manches longues, en six couleurs, se porte avec tout." : "Des pièces douces et faciles à assortir, pour la maison, le travail et les sorties."} Livré partout au Maroc, payé à la réception.</p>
      <p class="footer__contact">
        <a href="tel:${CONFIG.phone.replace(/\s/g, "")}">${icon("phone", 16)} ${esc(CONFIG.phone)}</a>
        <a href="${CONFIG.instagram}" target="_blank" rel="noopener">${icon("instagram", 16)} Instagram</a>
      </p>
    </section>
    <nav class="footer__links" aria-label="Informations">
      <h2 class="footer__h">Informations</h2>
      <ul>
        <li><a href="/contact">Contact</a></li>
        <li><a href="/livraison">Politique de livraison</a></li>
        <li><a href="/retours">Retours et échanges</a></li>
        <li><a href="/confidentialite">Politique de confidentialité</a></li>
        <li><a href="/conditions">Conditions générales de vente</a></li>
      </ul>
    </nav>
    <section class="footer__news">
      <h2 class="footer__title">Rejoignez Silya</h2>
      <p>Recevez nos nouveautés et nos offres réservées aux abonnées.</p>
      <form class="newsletter" novalidate>
        <label class="sr-only" for="nl-email">Adresse e-mail</label>
        <div class="newsletter__row">
          <input id="nl-email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="Votre adresse e-mail" required>
          <button class="btn btn--dark" type="submit">S'inscrire</button>
        </div>
        <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="newsletter__msg" role="status" aria-live="polite"></p>
      </form>
    </section>
  </div>
  <div class="container footer__bottom">
    <p>© Silya ${new Date().getFullYear()} · wearsilya.com</p>
    ${logo("footer__logo")}
  </div>
  <button class="to-top" type="button" aria-label="Revenir en haut de la page">${icon("arrow-up", 18)}</button>`;
}

// ── Behaviour ────────────────────────────────────────────────
function openDialog(d, trigger) {
  d.showModal();
  document.documentElement.classList.add("no-scroll");
  if (trigger) trigger.setAttribute("aria-expanded", "true");
  d.addEventListener("close", () => {
    document.documentElement.classList.remove("no-scroll");
    if (trigger) trigger.setAttribute("aria-expanded", "false");
  }, { once: true });
}

function wireDialogs() {
  $$("dialog").forEach((d) => {
    d.addEventListener("click", (e) => {
      if (e.target === d || e.target.closest("[data-close]")) d.close();
    });
  });
  const burger = $(".header__burger");
  burger.addEventListener("click", () => openDialog($("#drawer"), burger));

  // Close the drawer when a link to a section of the same page is tapped
  $$("#drawer a[href^='/#']").forEach((a) => a.addEventListener("click", () => $("#drawer").close()));

  const search = $("#search"), input = $("#search-input"), results = $("#search-results");
  if (!search) return;
  $$("[data-open-search]").forEach((b) => b.addEventListener("click", () => { openDialog(search, b); input.focus(); render(""); }));
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  function render(q) {
    const list = q ? PRODUCTS.filter((p) => norm(p.name).includes(norm(q))) : PRODUCTS.filter((p) => p.featured);
    results.innerHTML = list.length
      ? `<li class="search__hint">${q ? `${list.length} résultat${list.length > 1 ? "s" : ""}` : "Suggestions"}</li>` +
        list.slice(0, 8).map((p) => `<li><a href="${productUrl(p)}"><img src="${coverImage(p)}" alt="" width="48" height="64"><span>${esc(p.name)}</span><strong>${price(p.price)}</strong></a></li>`).join("")
      : `<li class="search__hint">Aucun produit ne correspond à « ${esc(q)} ». Essayez « legging » ou « ensemble ».</li>`;
  }
  input.addEventListener("input", () => render(input.value.trim()));
}

function wireNewsletter() {
  $$(".newsletter").forEach((form) => {
    const msg = $(".newsletter__msg", form), email = form.elements.email, btn = $("button", form);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (form.elements.website.value) return; // bot
      const value = email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
        msg.textContent = "Entrez une adresse e-mail valide, par exemple nom@gmail.com.";
        msg.className = "newsletter__msg is-error";
        email.setAttribute("aria-invalid", "true");
        email.focus();
        return;
      }
      email.removeAttribute("aria-invalid");
      btn.disabled = true; btn.textContent = "Inscription…";
      try {
        await sendToSheet({ type: "newsletter", email: value, page: location.pathname, createdAt: new Date().toISOString() });
        track("CompleteRegistration");
        form.reset();
        msg.textContent = "Merci, vous êtes inscrite. À très vite !";
        msg.className = "newsletter__msg is-ok";
      } catch {
        msg.textContent = "L'inscription n'a pas abouti. Vérifiez votre connexion puis réessayez.";
        msg.className = "newsletter__msg is-error";
      } finally {
        btn.disabled = false; btn.textContent = "S'inscrire";
      }
    });
  });
}

function wireToTop() {
  const btn = $(".to-top");
  const onScroll = () => btn.classList.toggle("is-visible", scrollY > 800);
  addEventListener("scroll", onScroll, { passive: true });
  btn.addEventListener("click", () => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
}

export function initLayout() {
  const h = $("#site-header"), f = $("#site-footer");
  if (h) h.innerHTML = header();
  if (f) f.innerHTML = footer();
  wireDialogs();
  wireNewsletter();
  wireToTop();
  const onScroll = () => h?.classList.toggle("is-scrolled", scrollY > 10);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

export { openDialog };
