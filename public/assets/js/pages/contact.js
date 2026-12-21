// Contact page: ways to reach Silya (values come from config.js).
import { initLayout } from "../layout.js";
import { CONFIG, whatsappLink } from "../config.js";
import { $, esc, icon } from "../ui.js";

initLayout();

const tel = CONFIG.phone.replace(/\s/g, "");
const ways = [
  ["chat", "WhatsApp", "Le plus rapide : écrivez-nous, nous répondons dans la journée.", whatsappLink("Bonjour Silya, j'ai une question."), "Écrire sur WhatsApp", true],
  ["phone", "Téléphone", esc(CONFIG.phone), `tel:${tel}`, "Appeler", false],
  ["instagram", "Instagram", "Nouveautés, avis clientes et messages privés.", CONFIG.instagram, "Voir Instagram", true],
  ["mail", "E-mail", esc(CONFIG.email), `mailto:${CONFIG.email}`, "Envoyer un e-mail", false],
];

$("#contact").innerHTML = `
  <div class="contact__grid">
    ${ways.map(([ic, title, text, href, cta, ext], i) => `
      <a class="contact__card ${i === 0 ? "contact__card--main" : ""}" href="${href}" ${ext ? 'target="_blank" rel="noopener"' : ""}>
        <span class="contact__icon">${icon(ic, 22)}</span>
        <h2>${title}</h2>
        <p>${text}</p>
        <span class="contact__cta">${cta} ${icon("chevron-right", 16)}</span>
      </a>`).join("")}
  </div>
  <div class="contact__info">
    <p>${icon("clock", 18)} <span><strong>Horaires :</strong> ${esc(CONFIG.hours)}</span></p>
    <p>${icon("truck", 18)} <span><strong>Livraison :</strong> ${esc(CONFIG.deliveryText)}, en ${esc(CONFIG.deliveryTime)}.</span></p>
  </div>
  <section class="contact__more" aria-labelledby="more-h">
    <h2 id="more-h">Vous trouverez peut-être la réponse ici</h2>
    <ul>
      <li><a href="/#questions">Questions fréquentes</a></li>
      <li><a href="/livraison">Politique de livraison</a></li>
      <li><a href="/retours">Retours et échanges</a></li>
    </ul>
  </section>`;
