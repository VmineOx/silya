// ─────────────────────────────────────────────────────────────
//  SILYA — le crop top (boutique à un seul produit)
//  Modifiez seulement les valeurs entre guillemets et les prix.
//  Photos : public/images/crop-top/
// ─────────────────────────────────────────────────────────────

const IMG = "/images/crop-top/";

export const CROP_TOP = {
  slug: "crop-top-manches-longues",
  name: "Crop Top Manches Longues Silya",
  sizes: ["XS", "S", "M", "L"],

  // Choix déjà sélectionnés pour chaque pièce du formulaire de commande
  defaultColor: "Rose",
  defaultSize: "XS",

  // Couleurs : nom affiché, pastille, photo portée
  colors: [
    { name: "Noir", hex: "#1d1b1c", image: IMG + "noir.webp" },
    { name: "Blanc", hex: "#ffffff", image: IMG + "blanc.webp" },
    { name: "Rouge", hex: "#c81d2a", image: IMG + "rouge.webp" },
    { name: "Bleu marine", hex: "#1f2b4f", image: IMG + "bleu-marine.webp" },
    { name: "Rose", hex: "#cf3f86", image: IMG + "rose.webp" },
    { name: "Marron", hex: "#4b2e24", image: IMG + "marron.webp" },
  ],

  // Offres : titre affiché, nombre de pièces, prix, ancien prix (barré), étiquette (ou null)
  offers: [
    { title: "Offre de 3 crop tops", pieces: 3, price: 199, oldPrice: null, tag: null, image: IMG + "pack-3.webp" },
    { title: "Offre pour 5 crop tops ⭐", pieces: 5, price: 299, oldPrice: null, tag: "Recommandé", image: IMG + "pack-5.webp" },
  ],

  // Lien de la page produit (à utiliser dans vos publicités)
  url: "/produits/crop-top-manches-longues",

  // Photos supplémentaires de la galerie (après les 6 couleurs)
  extraImages: [
    { src: IMG + "dos-rose.webp", alt: "Crop top rose vu de dos" },
    { src: IMG + "silhouette-blanc.webp", alt: "Crop top blanc porté avec un jean taille haute" },
    { src: IMG + "detail-col.webp", alt: "Détail du col rond et du tissu, bleu marine" },
    { src: IMG + "detail-elastique.webp", alt: "Le tissu élastique de la manche, rouge" },
  ],

  intro: "Un basique près du corps qu'on porte avec tout : jean, jupe ou pantalon large. Le tissu en polyamide élastique est souple, agréable sur la peau et suit vos mouvements toute la journée.",

  highlights: [
    ["Tissu", "Polyamide élastique"],
    ["Tailles", "XS, S, M, L"],
    ["Coupe", "Courte, près du corps"],
    ["Manches", "Longues"],
    ["Couleurs", "Noir, blanc, rouge, bleu marine, rose, marron"],
  ],
};

// Économie réelle d'une offre, comparée au prix par pièce de la plus petite offre
// (calculée toute seule quand vous changez les prix ; 0 = rien à afficher).
export function saving(offer) {
  const base = CROP_TOP.offers.reduce((a, o) => (o.pieces < a.pieces ? o : a));
  return Math.max(0, Math.round((base.price / base.pieces) * offer.pieces - offer.price));
}
