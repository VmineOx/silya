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
 * Les onglets « Commandes » et « Newsletter » sont créés automatiquement.
 * Après une modification de ce script : Déployer → Gérer les déploiements →
 * modifier (crayon) → Version : Nouvelle version → Déployer (l'URL reste la même).
 */

// Optionnel : l'identifiant du Google Sheet où écrire (la partie entre /d/ et /edit
// dans son lien). Vide = le Google Sheet depuis lequel ce script a été ouvert.
const SHEET_ID = "";

const ORDERS_SHEET = "Commandes";
const NEWSLETTER_SHEET = "Newsletter";

const ORDER_HEADERS = [
  "Date", "N° commande", "Nom complet", "Téléphone", "Ville", "Adresse",
  "Offre", "Pièces (couleur / taille)", "Nb pièces", "Total (DH)", "Statut", "Page", "Détail (JSON)",
];
const NEWSLETTER_HEADERS = ["Date", "E-mail", "Page"];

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

    if (data.type === "order") {
      const sheet = getSheet_(ss, ORDERS_SHEET, ORDER_HEADERS);
      const c = data.customer || {};
      const items = Array.isArray(data.items) ? data.items : [];
      const total = items.reduce((s, it) => s + Number(it.qty || 0) * Number(it.unitPrice || 0), 0);
      sheet.appendRow([
        new Date(),
        clean_(data.orderId),
        clean_(c.name),
        "'" + String(c.phone || "").replace(/[^\d+]/g, ""), // garde le 0 initial
        clean_(c.city),
        clean_(c.address),
        clean_(data.offer || (items.length ? items[0].name : "")),
        // ex. « 2 × Rose / XS » — une ligne par couleur et taille
        items.map((it) => Number(it.qty || 0) + " × " + clean_(it.color) + " / " + clean_(it.size)).join("\n"),
        items.reduce((s, it) => s + Number(it.qty || 0), 0),
        total,
        "Nouvelle",
        clean_(data.page),
        JSON.stringify(items),
      ]);
      return json_({ ok: true, orderId: data.orderId });
    }

    return json_({ ok: false, error: "unknown type" });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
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
    if (name === ORDERS_SHEET) {
      const statusCol = headers.indexOf("Statut") + 1;
      const rule = SpreadsheetApp.newDataValidation()
        .requireValueInList(["Nouvelle", "Confirmée", "Pas de réponse", "Annulée", "Expédiée", "Livrée", "Retournée"], true)
        .build();
      sheet.getRange(2, statusCol, 1000, 1).setDataValidation(rule);
    }
  }
  return sheet;
}

// Empêche qu'un texte commençant par = + - @ soit lu comme une formule.
function clean_(v) {
  const s = String(v == null ? "" : v).trim().slice(0, 500);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
