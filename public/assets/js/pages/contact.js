// Contact page: a message form (sent to the Google Sheet, "Messages" tab).
import { initLayout } from "../layout.js";
import { CONFIG } from "../config.js";
import { $, esc, icon, socials } from "../ui.js";
import { rules, normalizePhone } from "../order.js";
import { sendToSheet } from "../api.js";

initLayout();

const SUBJECTS = ["Question sur une commande", "Taille ou couleur", "Échange ou retour", "Autre"];
const FIELDS = [
  ["name", "Nom et prénom", "user", "الاسم الكامل", 'autocomplete="name" maxlength="80" dir="auto" required'],
  ["phone", "Téléphone", "phone", "الهاتف", 'type="tel" inputmode="tel" autocomplete="tel" maxlength="20" dir="auto" required'],
  ["email", "E-mail (facultatif)", "mail", "exemple@email.com", 'type="email" inputmode="email" autocomplete="email" maxlength="120"'],
];

const check = {
  name: rules.name,
  phone: rules.phone,
  email: (v) => (v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "Entrez une adresse e-mail valide, ou laissez vide." : ""),
  message: (v) => (v.length < 10 ? "Écrivez votre message (10 caractères minimum)." : ""),
};

$("#contact").innerHTML = `
  <div class="contact__layout">
    <form class="contact__form" id="contact-form" novalidate>
      <div class="form-alert" id="ct-alert" role="alert" tabindex="-1" hidden></div>
      ${FIELDS.map(([n, label, ic, ph, attrs]) => `
        <div class="cfield">
          <label for="c-${n}">${label}${attrs.includes("required") ? ' <span class="req" aria-hidden="true">*</span>' : ""}</label>
          <div class="cfield__box">
            <span class="cfield__icon">${icon(ic, 18)}</span>
            <input id="c-${n}" name="${n}" placeholder="${ph}" aria-describedby="ce-${n}" ${attrs}>
          </div>
          <p class="field__error" id="ce-${n}"></p>
        </div>`).join("")}
      <div class="cfield">
        <label for="c-subject">Sujet</label>
        <div class="select"><select id="c-subject" name="subject">${SUBJECTS.map((s) => `<option>${s}</option>`).join("")}</select>${icon("chevron-down", 16)}</div>
      </div>
      <div class="cfield">
        <label for="c-message">Message <span class="req" aria-hidden="true">*</span></label>
        <textarea id="c-message" name="message" rows="5" maxlength="1500" dir="auto" placeholder="Votre message… / رسالتك" required aria-describedby="ce-message"></textarea>
        <p class="field__error" id="ce-message"></p>
      </div>
      <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <button class="btn btn--dark btn--lg btn--block" type="submit" id="ct-submit">Envoyer le message</button>
    </form>

    <aside class="contact__side">
      <div class="contact__avail">
        <span class="contact__icon">${icon("clock", 22)}</span>
        <div><strong>Disponibles ${esc(CONFIG.hours)}</strong><p>Écrivez-nous à tout moment, nous vous répondons rapidement, en français ou en arabe.</p></div>
      </div>
      <ul class="contact__list">
        <li>${icon("phone", 18)} <a href="tel:${CONFIG.phone.replace(/\s/g, "")}">${esc(CONFIG.phone)}</a></li>
        <li>${icon("mail", 18)} <a href="mailto:${CONFIG.email}">${esc(CONFIG.email)}</a></li>
        <li>${icon("truck", 18)} <span>${esc(CONFIG.deliveryText)}, en ${esc(CONFIG.deliveryTime)}</span></li>
      </ul>
      <p class="contact__follow">Suivez-nous</p>
      ${socials("socials--contact")}
      <a class="contact__faq" href="/faq">${icon("chat", 18)} Une question fréquente ? Voir la FAQ ${icon("chevron-right", 16)}</a>
    </aside>
  </div>`;

const form = $("#contact-form"), alertBox = $("#ct-alert"), btn = $("#ct-submit");

function validate(n) {
  const el = form.elements[n], err = check[n](el.value.trim());
  $(`#ce-${n}`).textContent = err;
  el.setAttribute("aria-invalid", err ? "true" : "false");
  return !err;
}
Object.keys(check).forEach((n) => form.elements[n].addEventListener("blur", () => form.elements[n].value && validate(n)));

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (form.elements.website.value) return; // bot
  const bad = Object.keys(check).filter((n) => !validate(n));
  if (bad.length) {
    alertBox.textContent = bad.length === 1 ? "Un champ est à corriger." : `${bad.length} champs sont à corriger.`;
    alertBox.hidden = false;
    form.elements[bad[0]].focus();
    return;
  }
  alertBox.hidden = true;
  btn.disabled = true; btn.textContent = "Envoi…";
  const v = (n) => form.elements[n].value.trim();
  try {
    await sendToSheet({
      type: "contact", createdAt: new Date().toISOString(), page: location.pathname,
      name: v("name"), phone: normalizePhone(v("phone")), email: v("email"), subject: v("subject"), message: v("message"),
    });
    form.outerHTML = `
      <div class="contact__done" role="status" tabindex="-1" id="ct-done">
        <span class="contact__icon">${icon("check", 24)}</span>
        <h2>Message envoyé, merci !</h2>
        <p>Nous vous répondons très vite, par téléphone${v("email") ? " ou par e-mail" : ""}.</p>
        <a class="btn btn--line" href="/">Retour à l'accueil</a>
      </div>`;
    $("#ct-done").focus();
  } catch {
    alertBox.textContent = "Le message n'a pas pu être envoyé. Vérifiez votre connexion internet puis réessayez.";
    alertBox.hidden = false; alertBox.focus();
    btn.disabled = false; btn.textContent = "Envoyer le message";
  }
});
