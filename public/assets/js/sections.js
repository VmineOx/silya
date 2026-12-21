// Sections shared by the home page and the crop-top product page.
import { CONFIG } from "./config.js";
import { CROP_TOP as P } from "./crop-top.js";
import { $, esc, icon } from "./ui.js";

const fill = (sel, html) => { const el = $(sel); if (el) el.innerHTML = html; };

export function renderPerks(sel = "#perks") {
  fill(sel, [
    ["truck", "Livraison gratuite", "partout au Maroc"],
    ["cash", "Paiement à la livraison", "vous payez à la réception"],
    ["clock", `Livrée en ${CONFIG.deliveryTime}`, "après confirmation"],
    ["chat", "Service client 24h/24", "une question ? écrivez-nous"],
  ].map(([i, t, s]) => `<li>${icon(i, 26)}<p><strong>${t}</strong><span>${s}</span></p></li>`).join(""));
}

export function renderColorList(sel = "#color-list") {
  fill(sel, P.colors.map((c) =>
    `<li><span class="dot" style="background:${c.hex}" aria-hidden="true"></span>${esc(c.name)}</li>`).join(""));
}

export function renderSteps(sel = "#steps") {
  fill(sel, [
    ["bag", "Choisissez votre offre", "3, 5 ou 8 pièces, avec la couleur et la taille de chacune."],
    ["phone", "Nous vous appelons", "Notre équipe confirme avec vous la commande et l'adresse de livraison."],
    ["cash", "Recevez et payez", `Livraison gratuite en ${CONFIG.deliveryTime}. Vous payez en espèces au livreur.`],
  ].map(([i, t, s]) => `<li>${icon(i, 28)}<div><h3>${t}</h3><p>${s}</p></div></li>`).join(""));
}

export function renderFaq(sel = "#faq") {
  fill(sel, [
    ["Comment se passe le paiement ?", "Vous payez en espèces au livreur, au moment où vous recevez votre colis. Vous ne payez rien en ligne."],
    ["Combien coûte la livraison ?", `Rien : la livraison est gratuite partout au Maroc. Votre colis arrive en ${CONFIG.deliveryTime} après la confirmation de votre commande.`],
    ["Puis-je mélanger les couleurs et les tailles ?", "Oui. Dans votre offre, vous choisissez la couleur et la taille de chaque pièce, une par une."],
    ["Quelle taille choisir ?", `Prenez votre taille habituelle : le tissu élastique s'adapte à la silhouette. Un doute ? <a class="link" href="/contact">Écrivez-nous</a>, nous vous conseillons.`],
    ["Puis-je commander une seule pièce ?", "Le crop top est vendu par 3, 5 ou 8 pièces. Plus l'offre est grande, plus le prix par pièce baisse."],
    ["Et si la taille ne me va pas ?", `Vous avez 7 jours après la réception pour demander un échange de taille ou de couleur. Voir notre <a class="link" href="/retours">politique de retours et d'échanges</a>.`],
    ["Comment vous contacter ?", `Par notre <a class="link" href="/contact">formulaire de contact</a>, disponible ${CONFIG.hours}. Nous vous répondons rapidement, en français ou en arabe.`],
  ].map(([q, a]) => `<details><summary>${q}${icon("chevron-down", 20)}</summary><p>${a}</p></details>`).join(""));
}
