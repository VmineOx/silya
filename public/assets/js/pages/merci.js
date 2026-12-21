import { CONFIG } from "../config.js";
import { $, esc, icon, price, track, identify } from "../ui.js";
import { initLayout } from "../layout.js";

initLayout();

let order = null;
try { order = JSON.parse(sessionStorage.getItem("silya:lastOrder")); } catch { /* none */ }

// Conversion events: sent once per order (a reload of this page sends nothing).
if (order?.orderId && sessionStorage.getItem("silya:tracked") !== order.orderId) {
  sessionStorage.setItem("silya:tracked", order.orderId);
  const data = {
    value: order.total, currency: "MAD", content_type: "product",
    content_ids: [...new Set(order.items.map((i) => i.slug))],
    num_items: order.items.reduce((s, i) => s + i.qty, 0),
  };
  identify({ phone: order.customer?.phone }).finally(() => {
    track("Lead", data, "lead-" + order.orderId);
    track("Purchase", data, order.orderId);
  });
}

const first = order?.customer?.name?.split(/\s+/)[0];
const phone = order?.customer?.phone?.replace(/(\d{2})(?=\d)/g, "$1 ");

$("#thanks").innerHTML = `
  <div class="thanks__card">
    <div class="thanks__mark">${icon("check", 36)}</div>
    <h1>Merci${first ? ` ${esc(first)}` : ""}, votre commande est reçue</h1>
    <p class="lead" style="margin-top:12px">${order
      ? `Notre équipe vous appelle bientôt au <strong>${esc(phone)}</strong> pour confirmer. Gardez votre téléphone à portée de main.`
      : "Notre équipe vous appelle bientôt pour confirmer votre commande."}</p>
    ${order ? `<p class="thanks__ref">Commande ${esc(order.orderId)}</p>` : ""}

    ${order ? `<ul class="thanks__summary">
      ${order.offer ? `<li><p>${esc(order.items[0].name)} · ${esc(order.offer)}<span>${order.items.map((it) => `${esc(it.color)} / ${esc(it.size)}${it.qty > 1 ? ` × ${it.qty}` : ""}`).join(" · ")}</span></p><strong class="price">${price(order.total)}</strong></li>` : order.items.map((it) => `<li><p>${esc(it.name)}<span>${esc(it.size)} / ${esc(it.color)} · Qté ${it.qty}</span></p><strong class="price">${price(it.lineTotal)}</strong></li>`).join("")}
      <li><p>Livraison à ${esc(order.customer.city)}</p><strong style="color:var(--ok)">Gratuite</strong></li>
      <li><p><strong>Total à payer à la livraison</strong></p><strong class="price">${price(order.total)}</strong></li>
    </ul>` : ""}

    <ol class="thanks__steps">
      <li><div><strong>Appel de confirmation</strong><p>Nous vérifions avec vous la taille, la couleur et l'adresse.</p></div></li>
      <li><div><strong>Préparation et envoi</strong><p>Votre colis part dès que la commande est confirmée.</p></div></li>
      <li><div><strong>Livraison en ${esc(CONFIG.deliveryTime)}</strong><p>Vous payez en espèces au livreur, à la réception.</p></div></li>
    </ol>

    <div class="thanks__ctas">
      <a class="btn btn--line" href="/">Retour à l'accueil</a>
    </div>
  </div>`;
