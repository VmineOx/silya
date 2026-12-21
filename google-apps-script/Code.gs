/**
 * SILYA — réception des commandes et de la newsletter dans Google Sheets.
 *
 * Installation (une seule fois) :
 *  1. Ouvrez votre Google Sheet → Extensions → Apps Script.
 *  2. Supprimez le code présent, collez tout ce fichier, enregistrez.
 *  3. Déployer → Nouveau déploiement → type « Application web ».
 *     Exécuter en tant que : Moi   ·   Qui a accès : Tout le monde
 *  4. Autorisez l'accès, puis copiez l'URL de l'application web
 *     dans assets/js/config.js → sheetUrl.
 *
 * Après une modification de ce script : Déployer → Gérer les déploiements →
 * modifier (crayon) → Version : Nouvelle version → Déployer (l'URL reste la même).
 *
 * Fonctionnement :
 *  - Chaque nouvelle commande arrive dans l'onglet « Commandes » (statut Nouvelle)
 *    et vous recevez UN e-mail par commande (rien pour les autres modifications).
 *  - Les messages du formulaire de contact arrivent dans l'onglet « Messages »,
 *    avec un e-mail pour chacun.
 *  - Toutes les commandes restent dans « Commandes ». Changez le « Statut »
 *    avec la liste : la ligne prend la couleur du statut (vert = confirmée,
 *    rouge = annulée…). Les couleurs sont dans STATUS_COLORS.
 */

// Optionnel : l'identifiant du Google Sheet où écrire (la partie entre /d/ et /edit
// dans son lien). Vide = le Google Sheet depuis lequel ce script a été ouvert.
const SHEET_ID = "";

// E-mail qui reçoit les nouvelles commandes. Vide = le compte Google du script.
// Mettez NOTIFY_EMAIL = "non" pour ne recevoir aucun e-mail.
const NOTIFY_EMAIL = "";

const ORDERS_SHEET = "Commandes";
const NEWSLETTER_SHEET = "Newsletter";
const MESSAGES_SHEET = "Messages";

const STATUSES = ["Nouvelle", "Confirmée", "Pas de réponse", "Annulée", "Expédiée", "Livrée", "Retournée"];

// Anciens onglets par statut (version précédente du script) : voir regrouperCommandes().
const OLD_STATUS_TABS = ["Confirmées", "Pas de réponse", "Annulées", "Expédiées", "Livrées", "Retournées"];

// Couleur de la ligne selon son statut (fond, texte). Modifiez les codes si besoin.
const STATUS_COLORS = {
  "Nouvelle": ["#fff8e1", "#5d4a00"],       // jaune clair
  "Confirmée": ["#d9f2dc", "#1e5631"],      // vert
  "Pas de réponse": ["#ffe3c2", "#7a3e00"], // orange
  "Annulée": ["#f9d2d2", "#8a1c1c"],        // rouge
  "Expédiée": ["#d6e6fb", "#1a3f73"],       // bleu
  "Livrée": ["#b9e4bf", "#0f4020"],         // vert foncé
  "Retournée": ["#e6d7f5", "#4b2673"],      // violet
};

const ORDER_HEADERS = [
  "Date", "N° commande", "Nom complet", "Téléphone", "Ville", "Adresse",
  "Offre", "Pièces (couleur / taille)", "Total (DH)", "Statut", "Page",
];
const STATUS_COL = ORDER_HEADERS.indexOf("Statut") + 1;
const PHONE_COL = ORDER_HEADERS.indexOf("Téléphone") + 1;
const NEWSLETTER_HEADERS = ["Date", "E-mail", "Page"];
const MESSAGE_HEADERS = ["Date", "Nom", "Téléphone", "E-mail", "Sujet", "Message", "Traité ?"];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const data = JSON.parse(e.postData.contents);
    const ss = spreadsheet_();

    if (data.type === "newsletter") {
      const sheet = getSheet_(ss, NEWSLETTER_SHEET, NEWSLETTER_HEADERS);
      const email = clean_(data.email).toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json_({ ok: false, error: "email" });
      const existing = sheet.getRange(2, 2, Math.max(sheet.getLastRow() - 1, 1), 1).getValues().flat();
      if (!existing.includes(email)) sheet.appendRow([new Date(), email, clean_(data.page)]);
      return json_({ ok: true });
    }

    if (data.type === "contact") {
      const sheet = getSheet_(ss, MESSAGES_SHEET, MESSAGE_HEADERS);
      const m = {
        name: clean_(data.name),
        phone: String(data.phone || "").replace(/[^\d+]/g, ""),
        email: clean_(data.email),
        subject: clean_(data.subject),
        message: clean_(String(data.message || "").slice(0, 1500)),
      };
      if (!m.name || !m.message) return json_({ ok: false, error: "missing" });
      sheet.appendRow([new Date(), m.name, "'" + m.phone, m.email, m.subject, m.message, false]);
      sheet.getRange(sheet.getLastRow(), MESSAGE_HEADERS.length).insertCheckboxes();
      notifyMessage_(ss, m);
      return json_({ ok: true });
    }

    if (data.type === "order") {
      const sheet = getSheet_(ss, ORDERS_SHEET, ORDER_HEADERS);
      const c = data.customer || {};
      const items = Array.isArray(data.items) ? data.items : [];
      const total = items.reduce((s, it) => s + Number(it.qty || 0) * Number(it.unitPrice || 0), 0);
      const pieces = items.map((it) => Number(it.qty || 0) + " × " + clean_(it.color) + " / " + clean_(it.size));
      const order = {
        id: clean_(data.orderId),
        name: clean_(c.name),
        phone: String(c.phone || "").replace(/[^\d+]/g, ""),
        city: clean_(c.city),
        address: clean_(c.address),
        offer: clean_(data.offer || (items.length ? items[0].name : "")),
        pieces,
        count: items.reduce((s, it) => s + Number(it.qty || 0), 0),
        total,
      };
      sheet.appendRow([
        new Date(), order.id, order.name,
        "'" + order.phone, // garde le 0 initial
        order.city, order.address, order.offer,
        pieces.join("\n"), // ex. « 2 × Rose / XS », une ligne par couleur et taille
        total, "Nouvelle", clean_(data.page),
      ]);
      notify_(ss, order);
      return json_({ ok: true, orderId: data.orderId });
    }

    return json_({ ok: false, error: "unknown type" });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// À lancer UNE fois depuis l'éditeur Apps Script (choisir « regrouperCommandes »
// puis ▶ Exécuter) : remet dans « Commandes » les lignes rangées dans les anciens
// onglets de statut, trie par date, puis supprime ces onglets devenus vides.
function regrouperCommandes() {
  const ss = spreadsheet_();
  const main = getSheet_(ss, ORDERS_SHEET, ORDER_HEADERS);
  let moved = 0;
  OLD_STATUS_TABS.forEach((name) => {
    const tab = ss.getSheetByName(name);
    if (!tab) return;
    const n = tab.getLastRow() - 1;
    if (n > 0) {
      tab.getRange(2, 1, n, ORDER_HEADERS.length).getValues().forEach((row) => {
        main.appendRow(row.map((v, i) => {
          if (i + 1 === PHONE_COL) return "'" + String(v); // garde le 0 initial
          return typeof v === "string" && /^[=+\-@]/.test(v) ? "'" + v : v; // garde le texte tel quel
        }));
        moved++;
      });
    }
    ss.deleteSheet(tab);
  });
  if (main.getLastRow() > 2) main.getRange(2, 1, main.getLastRow() - 1, ORDER_HEADERS.length).sort({ column: 1, ascending: true });
  console.log(moved + " commande(s) remise(s) dans « Commandes ».");
}

// Un e-mail par nouvelle commande (les autres modifications n'envoient rien).
// Un e-mail par message du formulaire de contact.
function notifyMessage_(ss, m) {
  if (NOTIFY_EMAIL === "non") return;
  try {
    const to = NOTIFY_EMAIL || Session.getEffectiveUser().getEmail();
    if (!to) return;
    MailApp.sendEmail({
      to,
      replyTo: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m.email) ? m.email : undefined,
      subject: "Nouveau message Silya · " + m.subject + " · " + m.name,
      body: [
        "Nouveau message depuis la page Contact", "",
        "Nom : " + m.name,
        "Téléphone : " + m.phone,
        "E-mail : " + (m.email || "non indiqué"),
        "Sujet : " + m.subject, "",
        m.message, "",
        "Google Sheet : " + ss.getUrl(),
      ].join("\n"),
    });
  } catch (err) {
    console.warn("E-mail non envoyé : " + err); // le message reste enregistré
  }
}

function notify_(ss, o) {
  if (NOTIFY_EMAIL === "non") return;
  try {
    const to = NOTIFY_EMAIL || Session.getEffectiveUser().getEmail();
    if (!to) return;
    MailApp.sendEmail({
      to,
      subject: "Nouvelle commande " + o.id + " · " + o.total + " DH · " + o.city,
      body: [
        "Nouvelle commande Silya", "",
        "N° : " + o.id,
        "Nom : " + o.name,
        "Téléphone : " + o.phone,
        "Ville : " + o.city,
        "Adresse : " + o.address, "",
        o.offer + " (" + o.count + " pièces)",
        o.pieces.join("\n"), "",
        "Total : " + o.total + " DH (paiement à la livraison)", "",
        "Google Sheet : " + ss.getUrl(),
      ].join("\n"),
    });
  } catch (err) {
    console.warn("E-mail non envoyé : " + err); // la commande reste enregistrée
  }
}

// Ouvrir l'URL dans un navigateur affiche ce message : utile pour vérifier le déploiement.
// Indique aussi dans quel Google Sheet les commandes arrivent, et ses onglets.
function doGet() {
  const ss = spreadsheet_();
  return json_({
    ok: true,
    message: "Silya : le script fonctionne.",
    googleSheet: ss ? ss.getName() : "AUCUN : ouvrez ce script depuis votre Google Sheet (Extensions, Apps Script) ou remplissez SHEET_ID",
    onglets: ss ? ss.getSheets().map((sh) => sh.getName() + " (" + Math.max(sh.getLastRow() - 1, 0) + " lignes)") : [],
  });
}

function spreadsheet_() {
  return SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
}

function getSheet_(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#f4e9e8");
    sheet.setFrozenRows(1);
    if (headers === ORDER_HEADERS) {
      const rule = SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).build();
      sheet.getRange(2, STATUS_COL, 2000, 1).setDataValidation(rule);
    }
  }
  if (headers === ORDER_HEADERS) colorRules_(sheet);
  return sheet;
}

// Colore chaque ligne selon son « Statut » (mise en forme conditionnelle :
// la couleur suit le statut, même modifié à la main). Ajoutée une seule fois par onglet.
function colorRules_(sheet) {
  const col = "$" + colLetter_(STATUS_COL) + "2";
  const rules = sheet.getConditionalFormatRules();
  const done = rules.some((r) => {
    const c = r.getBooleanCondition();
    return c && String(c.getCriteriaValues()[0]).indexOf(col + "=") !== -1;
  });
  if (done) return;
  const area = sheet.getRange("A2:" + colLetter_(ORDER_HEADERS.length));
  const added = STATUSES.map((s) => SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied("=" + col + '="' + s + '"')
    .setBackground(STATUS_COLORS[s][0])
    .setFontColor(STATUS_COLORS[s][1])
    .setRanges([area])
    .build());
  sheet.setConditionalFormatRules(rules.concat(added));
}

function colLetter_(n) {
  return String.fromCharCode(64 + n); // jusqu'à 26 colonnes (Z)
}

// Empêche qu'un texte commençant par = + - @ soit lu comme une formule.
function clean_(v) {
  const s = String(v == null ? "" : v).trim().slice(0, 500);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
