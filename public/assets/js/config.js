// ─────────────────────────────────────────────────────────────
//  SILYA — réglages de la boutique
//  Modifiez seulement les valeurs entre guillemets.
// ─────────────────────────────────────────────────────────────

export const CONFIG = {
  brand: "Silya",

  // true = boutique à un seul produit (le crop top) : menu, catégories et
  // recherche sont masqués. false = boutique complète (catégories, produits).
  singleProduct: true,

  // Meta Pixel (Gestionnaire d'événements). Vide = pas de pixel.
  metaPixelId: "1729010518837626",

  // URL de l'application web Google Apps Script (Déployer → Application web).
  // Tant qu'elle est vide, les commandes ne sont PAS enregistrées (mode démo).
  sheetUrl: "https://script.google.com/macros/s/AKfycbwWHMjmQliqiNotAeZcAkVq5l_rOfNM8O85BqLsdh_4myzbeXj-PoJiF5dq_o2ST7Lm/exec",

  // Contact (liens provisoires, à remplacer)
  phone: "+212 600 000 000",
  whatsapp: "212600000000", // numéro au format international, sans + ni espaces
  instagram: "https://instagram.com/wearsilya",
  email: "contact@wearsilya.com",

  // Livraison
  deliveryText: "Livraison gratuite partout au Maroc",
  deliveryTime: "24h à 48h",

  // Horaires affichés sur la page Contact (à adapter)
  hours: "Tous les jours, de 9h à 21h",
  currency: "DH",
};

export const whatsappLink = (message = "") =>
  `https://wa.me/${CONFIG.whatsapp}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
