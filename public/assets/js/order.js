// Cash-on-delivery order form.
// openOrder(items) takes a LIST of items so a cart can reuse it later:
//   items = [{ slug, name, size, color, qty, unitPrice, image }]
import { CONFIG } from "./config.js";
import { $, esc, icon, price, track } from "./ui.js";
import { sendToSheet } from "./api.js";
import { openDialog } from "./layout.js";

export const CITIES = ["Casablanca", "Rabat", "Salé", "Témara", "Kénitra", "Mohammédia", "Marrakech", "Fès", "Meknès", "Tanger", "Tétouan", "Agadir", "Inezgane", "Aït Melloul", "Oujda", "Nador", "Béni Mellal", "Khouribga", "El Jadida", "Safi", "Essaouira", "Settat", "Berrechid", "Khémisset", "Larache", "Ksar El Kébir", "Al Hoceïma", "Taza", "Errachidia", "Ouarzazate", "Guelmim", "Laâyoune", "Dakhla", "Tiznit", "Taroudant", "Berkane", "Taourirt", "Sidi Kacem", "Sidi Slimane", "Khénifra", "Azrou", "Ifrane", "Fquih Ben Salah", "Youssoufia", "Benslimane", "Bouskoura", "Skhirat", "Chefchaouen", "Fnideq", "M'diq", "Martil", "Ouezzane", "Sefrou", "Midelt", "Zagora", "Tan-Tan", "Smara", "Bouznika", "Had Soualem", "Dar Bouazza"];

let dialog, items = [], opts = {};

function build() {
  dialog = document.createElement("dialog");
  dialog.className = "order";
  dialog.setAttribute("aria-labelledby", "order-title");
  dialog.innerHTML = `
    <div class="order__head">
      <h2 id="order-title">Finaliser ma commande</h2>
      <button class="icon-btn" type="button" data-close aria-label="Fermer">${icon("x", 22)}</button>
    </div>
    <form class="order__body" id="order-form" novalidate>
      <div id="order-items"></div>
      <p class="order__cod">${icon("cash", 22)} <span><strong>Paiement à la livraison.</strong> Vous ne payez rien maintenant.</span></p>

      <div class="form-alert" id="order-alert" role="alert" tabindex="-1" hidden></div>

      <div class="field">
        <label for="f-name">Nom complet <span class="req" aria-hidden="true">*</span></label>
        <input id="f-name" name="name" autocomplete="name" required aria-describedby="e-name" maxlength="80">
        <p class="field__error" id="e-name"></p>
      </div>
      <div class="field">
        <label for="f-phone">Téléphone <span class="req" aria-hidden="true">*</span></label>
        <input id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="06 12 34 56 78" required aria-describedby="h-phone e-phone" maxlength="20">
        <p class="field__help" id="h-phone">Nous vous appelons sur ce numéro pour confirmer la commande.</p>
        <p class="field__error" id="e-phone"></p>
      </div>
      <div class="field">
        <label for="f-city">Ville <span class="req" aria-hidden="true">*</span></label>
        <input id="f-city" name="city" list="cities" autocomplete="address-level2" required aria-describedby="e-city" maxlength="60">
        <datalist id="cities">${CITIES.map((c) => `<option value="${c}"></option>`).join("")}</datalist>
        <p class="field__error" id="e-city"></p>
      </div>
      <div class="field">
        <label for="f-address">Adresse <span class="req" aria-hidden="true">*</span></label>
        <textarea id="f-address" name="address" autocomplete="street-address" placeholder="Quartier, rue, numéro, immeuble…" required aria-describedby="e-address" maxlength="250"></textarea>
        <p class="field__error" id="e-address"></p>
      </div>
      <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">

      <div class="order__total" id="order-total"></div>
      <button class="btn btn--dark btn--lg btn--block" type="submit" id="order-submit"></button>
      <p class="order__legal">En commandant, vous acceptez nos <a href="/conditions" target="_blank">conditions générales de vente</a>.</p>
    </form>`;
  document.body.append(dialog);
  dialog.addEventListener("click", (e) => { if (e.target === dialog || e.target.closest("[data-close]")) dialog.close(); });

  const form = $("#order-form", dialog);
  ["name", "phone", "city", "address"].forEach((n) => {
    const el = form.elements[n];
    el.addEventListener("blur", () => { if (el.value.trim()) validateField(n); });
    el.addEventListener("input", () => { if (el.getAttribute("aria-invalid") === "true") validateField(n); });
  });
  form.addEventListener("submit", submit);
}

// ── Validation ───────────────────────────────────────────────
export function normalizePhone(raw) {
  let d = String(raw).replace(/[^\d+]/g, "");
  if (d.startsWith("+212")) d = "0" + d.slice(4);
  else if (d.startsWith("00212")) d = "0" + d.slice(5);
  else if (d.startsWith("212") && d.length === 12) d = "0" + d.slice(3);
  return /^0[5-7]\d{8}$/.test(d) ? d : null;
}

export const rules = {
  name: (v) => (v.length < 3 ? "Entrez votre nom et prénom." : !/\p{L}/u.test(v) ? "Le nom doit contenir des lettres." : ""),
  phone: (v) => (!v ? "Entrez votre numéro de téléphone." : !normalizePhone(v) ? "Entrez un numéro marocain à 10 chiffres qui commence par 05, 06 ou 07." : ""),
  city: (v) => (v.length < 2 ? "Entrez votre ville." : ""),
  address: (v) => (v.length < 6 ? "Entrez votre adresse complète : quartier, rue et numéro." : ""),
};

function validateField(n) {
  const el = $("#order-form", dialog).elements[n];
  const msg = rules[n](el.value.trim());
  el.setAttribute("aria-invalid", msg ? "true" : "false");
  $("#e-" + n, dialog).textContent = msg;
  return !msg;
}

// ── Render ───────────────────────────────────────────────────
const total = () => opts.total ?? items.reduce((s, it) => s + it.qty * it.unitPrice, 0);

function renderItems() {
  $("#order-items", dialog).innerHTML = opts.offer ? `
    <div class="order__item order__item--pack">
      <img src="${opts.image || items[0].image}" alt="" width="64" height="64">
      <div><strong>${esc(items[0].name)}</strong><p>${esc(opts.offer)}</p>
        <ul class="order__pieces">${items.map((it) => `<li>${esc(it.color)} · ${esc(it.size)}${it.qty > 1 ? ` <b>× ${it.qty}</b>` : ""}</li>`).join("")}</ul>
      </div>
      <span class="price">${price(total())}${opts.oldTotal ? `<s class="price-old"><span class="sr-only">au lieu de </span>${price(opts.oldTotal)}</s>` : ""}</span>
    </div>` : items.map((it) => `
    <div class="order__item">
      <img src="${it.image}" alt="" width="64" height="85">
      <div><strong>${esc(it.name)}</strong><p>${esc(it.size)} / ${esc(it.color)} · Qté ${it.qty}</p></div>
      <span class="price">${price(it.qty * it.unitPrice)}</span>
    </div>`).join("");
  $("#order-total", dialog).innerHTML = `
    <div><span>Sous-total</span><span>${price(total())}</span></div>
    <div><span>Livraison</span><span class="free">Gratuite</span></div>
    <div class="grand"><span>Total à payer à la livraison</span><span>${price(total())}</span></div>`;
  setButton(false);
}

function setButton(loading) {
  const b = $("#order-submit", dialog);
  b.disabled = loading;
  b.innerHTML = loading
    ? `<span class="spinner" aria-hidden="true"></span> Envoi de la commande…`
    : `${icon("check", 20)} Confirmer ma commande · ${price(total())}`;
}

// ── Submit ───────────────────────────────────────────────────
async function submit(e) {
  e.preventDefault();
  const form = e.currentTarget, alertBox = $("#order-alert", dialog);
  if (form.elements.website.value) return; // bot

  const fields = ["name", "phone", "city", "address"];
  const invalid = fields.filter((n) => !validateField(n));
  if (invalid.length) {
    alertBox.hidden = false;
    alertBox.textContent = invalid.length === 1 ? "Un champ est à corriger avant d'envoyer la commande." : `${invalid.length} champs sont à corriger avant d'envoyer la commande.`;
    form.elements[invalid[0]].focus();
    return;
  }
  alertBox.hidden = true;

  setButton(true);
  try {
    await placeOrder({
      customer: { name: form.elements.name.value, phone: form.elements.phone.value, city: form.elements.city.value, address: form.elements.address.value },
      items, total: total(), offer: opts.offer,
    });
  } catch {
    setButton(false);
    alertBox.hidden = false;
    alertBox.innerHTML = SEND_ERROR;
    alertBox.focus();
  }
}

export const SEND_ERROR = `La commande n'a pas pu être envoyée. Vérifiez votre connexion internet puis réessayez, ou commandez sur <a href="https://wa.me/${CONFIG.whatsapp}" target="_blank" rel="noopener" style="text-decoration:underline">WhatsApp</a>.`;

// Sends an order to the Google Sheet, then opens the thank-you page.
// Used by the order dialog and by the order form on the product page.
// Throws if the order could not be sent.
export async function placeOrder({ customer, items: list, total: sum, offer }) {
  const order = {
    type: "order",
    orderId: "SIL-" + Date.now().toString(36).toUpperCase().slice(-6) + Math.floor(Math.random() * 90 + 10),
    createdAt: new Date().toISOString(),
    customer: {
      name: customer.name.trim(),
      phone: normalizePhone(customer.phone),
      city: customer.city.trim(),
      address: customer.address.trim(),
    },
    items: list.map(({ image, ...rest }) => ({ ...rest, lineTotal: rest.qty * rest.unitPrice })),
    total: sum ?? list.reduce((s, it) => s + it.qty * it.unitPrice, 0),
    ...(offer ? { offer } : {}),
    page: location.href,
  };
  await sendToSheet(order);
  track("Lead", { value: order.total, currency: "MAD", content_ids: order.items.map((i) => i.slug) });
  track("Purchase", { value: order.total, currency: "MAD" });
  sessionStorage.setItem("silya:lastOrder", JSON.stringify({ ...order, items: list.map((it) => ({ ...it, lineTotal: it.qty * it.unitPrice })) }));
  location.href = "/merci";
}

// options (optional): { offer: "Pack 3 pièces", total: 150, oldTotal: 200, image }
export function openOrder(list, options = {}) {
  if (!dialog) build();
  items = list;
  opts = options;
  renderItems();
  openDialog(dialog);
  track("InitiateCheckout", { value: total(), currency: "MAD" });
  setTimeout(() => $("#f-name", dialog).focus(), 50);
}
