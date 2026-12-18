import { CONFIG } from "./config.js";

// Sends data to the Google Apps Script web app.
// "text/plain" + no-cors avoids the CORS preflight Apps Script cannot answer.
export async function sendToSheet(payload) {
  if (!CONFIG.sheetUrl) {
    console.warn("[Silya] sheetUrl est vide dans assets/js/config.js : mode démo, rien n'est enregistré.", payload);
    await new Promise((r) => setTimeout(r, 500));
    return { demo: true };
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    await fetch(CONFIG.sheetUrl, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      signal: ctrl.signal,
    });
    return { ok: true };
  } finally {
    clearTimeout(timer);
  }
}
