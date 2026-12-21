// Contact page: a simple message form (sent to the Google Sheet, "Messages" tab).
import { initLayout } from "../layout.js";
import { CONFIG } from "../config.js";
import { $, esc, icon, track, identify } from "../ui.js";
import { renderPerks } from "../sections.js";
import { sendToSheet } from "../api.js";

initLayout();
renderPerks();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const check = {
  email: (v) => (!v ? "Entrez votre adresse e-mail." : !EMAIL_RE.test(v) ? "Entrez une adresse e-mail valide." : ""),
  message: (v) => (v.length < 5 ? "Écrivez votre message." : ""),
};

$("#contact").innerHTML = `
  <form class="cform" id="contact-form" novalidate>
    <div class="cform__row">
      <div class="cform__field">
        <label class="sr-only" for="c-name">Nom</label>
        <input id="c-name" name="name" placeholder="Nom" autocomplete="name" maxlength="80" dir="auto">
      </div>
      <div class="cform__field">
        <label class="sr-only" for="c-email">E-mail (obligatoire)</label>
        <input id="c-email" name="email" type="email" inputmode="email" placeholder="E-mail *" autocomplete="email" maxlength="120" required aria-describedby="ce-email">
        <p class="field__error" id="ce-email"></p>
      </div>
    </div>
    <div class="cform__field">
      <label class="sr-only" for="c-phone">Téléphone</label>
      <input id="c-phone" name="phone" type="tel" inputmode="tel" placeholder="Téléphone" autocomplete="tel" maxlength="20" dir="auto">
    </div>
    <div class="cform__field">
      <label class="sr-only" for="c-message">Message (obligatoire)</label>
      <textarea id="c-message" name="message" rows="4" maxlength="1500" placeholder="Message *" dir="auto" required aria-describedby="ce-message"></textarea>
      <p class="field__error" id="ce-message"></p>
    </div>
    <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <p class="form-alert" id="ct-alert" role="alert" tabindex="-1" hidden></p>
    <button class="cform__send" type="submit" id="ct-submit">Envoyer</button>
  </form>
`;

const form = $("#contact-form"), alertBox = $("#ct-alert"), btn = $("#ct-submit");
const v = (n) => form.elements[n].value.trim();

function validate(n) {
  const err = check[n](v(n));
  $(`#ce-${n}`).textContent = err;
  form.elements[n].setAttribute("aria-invalid", err ? "true" : "false");
  return !err;
}
Object.keys(check).forEach((n) => form.elements[n].addEventListener("blur", () => v(n) && validate(n)));

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (form.elements.website.value) return; // bot
  const bad = Object.keys(check).filter((n) => !validate(n));
  if (bad.length) { form.elements[bad[0]].focus(); return; }
  alertBox.hidden = true;
  btn.disabled = true; btn.textContent = "Envoi…";
  try {
    await sendToSheet({
      type: "contact", createdAt: new Date().toISOString(), page: location.pathname,
      name: v("name"), email: v("email"), phone: v("phone"), message: v("message"),
    });
    identify({ email: v("email"), phone: v("phone") }).finally(() => track("Contact"));
    form.outerHTML = `
      <div class="cform__done" role="status" tabindex="-1" id="ct-done">
        <span class="cform__check">${icon("check", 24)}</span>
        <h2>Message envoyé, merci !</h2>
        <p>Nous vous répondons très vite par e-mail.</p>
      </div>`;
    $("#ct-done").focus();
  } catch {
    alertBox.textContent = "Le message n'a pas pu être envoyé. Vérifiez votre connexion internet puis réessayez.";
    alertBox.hidden = false; alertBox.focus();
    btn.disabled = false; btn.textContent = "Envoyer";
  }
});
