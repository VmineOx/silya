// ─────────────────────────────────────────────────────────────
//  SILYA — catégories et produits
//
//  Ajouter un produit : copiez un bloc { ... } dans PRODUCTS et
//  changez ses valeurs. Sa page sera : wearsilya.com/produits/<slug>
//
//  images : laissez [] pour une image provisoire, ou mettez vos photos :
//    images: ["/images/produits/mon-produit-1.webp", "/images/produits/mon-produit-2.webp"]
//  type (forme de l'image provisoire) : set, top, tank, legging, shorts, culotte, pack
//  badge : "Nouveau", "Meilleure vente" ou null
//  featured : true pour l'afficher dans « Les favoris Silya »
// ─────────────────────────────────────────────────────────────

export const CATEGORIES = [
  { slug: "ensembles", name: "Ensembles", intro: "Des ensembles assortis, pensés pour être portés du matin au soir." },
  { slug: "packs", name: "Packs", intro: "Vos essentiels réunis, à un prix plus doux." },
  { slug: "hauts", name: "Hauts", intro: "T-shirts, débardeurs et tops près du corps." },
  { slug: "bas", name: "Bas", intro: "Leggings et cyclistes confortables, qui tiennent en place." },
  { slug: "culottes", name: "Culottes", intro: "Des basiques en coton, doux pour tous les jours." },
];

const C = {
  noir: { name: "Noir", hex: "#1F1B1C" },
  blanc: { name: "Blanc", hex: "#FFFFFF" },
  beige: { name: "Beige", hex: "#D9C2A7" },
  bordeaux: { name: "Bordeaux", hex: "#6B1E2E" },
  sauge: { name: "Sauge", hex: "#9CAF9F" },
  taupe: { name: "Taupe", hex: "#A8907E" },
  ciel: { name: "Bleu ciel", hex: "#A9C4E8" },
  rose: { name: "Rose poudré", hex: "#D7AFAF" },
  gris: { name: "Gris chiné", hex: "#B8B4B2" },
};

const ALL_SIZES = ["S", "M", "L", "XL", "2XL"];

export const PRODUCTS = [
  // ── Ensembles ──
  {
    slug: "ensemble-col-v-legging",
    name: "Ensemble T-shirt Col V & Legging",
    category: "ensembles", type: "set",
    price: 219, oldPrice: 259, badge: "Nouveau", featured: true,
    sizes: ALL_SIZES, colors: [C.bordeaux, C.noir, C.beige],
    description: "Un t-shirt manches longues col V et son legging assorti, dans un coton doux et légèrement extensible. L'ensemble se porte à la maison comme en sortie, avec une veste ou un long cardigan.",
    details: { Matière: "Coton peigné et élasthanne", Coupe: "Près du corps, taille haute", Entretien: "Lavage à 30 °C, sans sèche-linge" },
    images: [],
  },
  {
    slug: "ensemble-col-rond-legging",
    name: "Ensemble T-shirt Col Rond & Legging",
    category: "ensembles", type: "set",
    price: 219, oldPrice: 259, badge: null, featured: false,
    sizes: ALL_SIZES, colors: [C.noir, C.blanc, C.gris],
    description: "La version col rond de notre ensemble le plus porté. Une matière souple qui garde sa forme, lavage après lavage.",
    details: { Matière: "Coton peigné et élasthanne", Coupe: "Près du corps, taille haute", Entretien: "Lavage à 30 °C, sans sèche-linge" },
    images: [],
  },
  {
    slug: "ensemble-manches-courtes",
    name: "Ensemble Manches Courtes",
    category: "ensembles", type: "set",
    price: 189, oldPrice: 229, badge: "Meilleure vente", featured: true,
    sizes: ALL_SIZES, colors: [C.noir, C.beige, C.rose],
    description: "Un t-shirt manches courtes et un legging long, pour les journées douces. Simple, confortable et facile à associer.",
    details: { Matière: "Coton et élasthanne", Coupe: "Ajustée", Entretien: "Lavage à 30 °C" },
    images: [],
  },
  {
    slug: "ensemble-debardeur-cycliste",
    name: "Ensemble Débardeur & Cycliste",
    category: "ensembles", type: "set",
    price: 169, oldPrice: 209, badge: null, featured: false,
    sizes: ALL_SIZES, colors: [C.blanc, C.noir, C.sauge],
    description: "Un débardeur à fines bretelles et un cycliste assorti, pour le sport, la maison ou les chaudes journées d'été.",
    details: { Matière: "Coton côtelé et élasthanne", Coupe: "Près du corps", Entretien: "Lavage à 30 °C" },
    images: [],
  },
  {
    slug: "ensemble-corsaire",
    name: "Ensemble Col V & Corsaire",
    category: "ensembles", type: "set",
    price: 179, oldPrice: 219, badge: null, featured: false,
    sizes: ALL_SIZES, colors: [C.taupe, C.noir],
    description: "Un haut col V et un corsaire mi-mollet. La longueur idéale entre le legging et le cycliste.",
    details: { Matière: "Coton et élasthanne", Coupe: "Ajustée, longueur mi-mollet", Entretien: "Lavage à 30 °C" },
    images: [],
  },

  // ── Packs ──
  {
    slug: "pack-3-tshirts-col-v",
    name: "Pack 3 T-shirts Manches Longues Col V",
    category: "packs", type: "pack",
    price: 297, oldPrice: 357, badge: "Meilleure vente", featured: true,
    sizes: ALL_SIZES, colors: [{ name: "Noir, Blanc, Beige", hex: [C.noir.hex, C.blanc.hex, C.beige.hex] }],
    description: "Trois t-shirts manches longues col V dans les trois couleurs de base : noir, blanc et beige. De quoi composer toute la semaine.",
    details: { Contenu: "3 t-shirts (noir, blanc, beige)", Matière: "Coton peigné et élasthanne", Entretien: "Lavage à 30 °C" },
    images: [],
  },
  {
    slug: "pack-3-ensembles",
    name: "Pack 3 Ensembles Manches Longues",
    category: "packs", type: "pack",
    price: 569, oldPrice: 657, badge: "Nouveau", featured: false,
    sizes: ALL_SIZES, colors: [{ name: "Noir, Bordeaux, Blanc", hex: [C.noir.hex, C.bordeaux.hex, C.blanc.hex] }],
    description: "Trois ensembles t-shirt et legging, pour avoir toujours une tenue propre et assortie sous la main.",
    details: { Contenu: "3 ensembles (noir, bordeaux, blanc)", Matière: "Coton et élasthanne", Entretien: "Lavage à 30 °C" },
    images: [],
  },
  {
    slug: "pack-famille",
    name: "Pack Famille Mère & Fille",
    category: "packs", type: "pack",
    price: 649, oldPrice: 736, badge: null, featured: false,
    sizes: ALL_SIZES, colors: [{ name: "Noir, Beige, Rose poudré", hex: [C.noir.hex, C.beige.hex, C.rose.hex] }],
    description: "Deux ensembles femme et deux ensembles fille assortis. Précisez la taille de votre fille dans l'adresse ou lors de l'appel de confirmation.",
    details: { Contenu: "2 ensembles femme + 2 ensembles fille", Matière: "Coton et élasthanne", Entretien: "Lavage à 30 °C" },
    images: [],
  },

  // ── Hauts ──
  {
    slug: "tshirt-manches-longues-col-v",
    name: "T-shirt Manches Longues Col V",
    category: "hauts", type: "top",
    price: 119, oldPrice: null, badge: "Nouveau", featured: true,
    sizes: ALL_SIZES, colors: [C.beige, C.noir, C.blanc, C.bordeaux, C.sauge, C.taupe, C.ciel],
    description: "L'essentiel de tous les jours : coupe près du corps, col V féminin et manches longues. Il se porte seul, sous une veste ou avec un legging.",
    details: { Matière: "Coton peigné avec une touche d'élasthanne", Coupe: "Slim, col V", Entretien: "Lavage à 30 °C avec des couleurs similaires" },
    images: [],
  },
  {
    slug: "tshirt-manches-longues-col-rond",
    name: "T-shirt Manches Longues Col Rond",
    category: "hauts", type: "top",
    price: 119, oldPrice: null, badge: null, featured: false,
    sizes: ALL_SIZES, colors: [C.noir, C.blanc, C.beige, C.gris],
    description: "Le même confort que notre col V, avec un col rond plus couvrant.",
    details: { Matière: "Coton peigné et élasthanne", Coupe: "Slim, col rond", Entretien: "Lavage à 30 °C" },
    images: [],
  },
  {
    slug: "debardeur-essentiel",
    name: "Débardeur Essentiel",
    category: "hauts", type: "tank",
    price: 79, oldPrice: 99, badge: null, featured: false,
    sizes: ALL_SIZES, colors: [C.blanc, C.noir, C.beige],
    description: "Un débardeur côtelé, à porter seul l'été ou en première couche l'hiver.",
    details: { Matière: "Coton côtelé", Coupe: "Près du corps", Entretien: "Lavage à 30 °C" },
    images: [],
  },
  {
    slug: "top-fines-bretelles",
    name: "Top Fines Bretelles",
    category: "hauts", type: "tank",
    price: 69, oldPrice: null, badge: null, featured: false,
    sizes: ALL_SIZES, colors: [C.noir, C.blanc, C.rose],
    description: "Un top léger à fines bretelles, discret sous une chemise ou un gilet.",
    details: { Matière: "Coton et élasthanne", Coupe: "Ajustée", Entretien: "Lavage à 30 °C" },
    images: [],
  },

  // ── Bas ──
  {
    slug: "legging-coton",
    name: "Legging Coton Taille Haute",
    category: "bas", type: "legging",
    price: 119, oldPrice: 149, badge: "Meilleure vente", featured: true,
    sizes: ALL_SIZES, colors: [C.beige, C.noir, C.gris],
    description: "Un legging taille haute qui ne glisse pas et ne devient pas transparent. La base de toutes nos tenues.",
    details: { Matière: "Coton épais et élasthanne", Coupe: "Taille haute, longueur cheville", Entretien: "Lavage à 30 °C" },
    images: [],
  },
  {
    slug: "cycliste-confort",
    name: "Cycliste Confort",
    category: "bas", type: "shorts",
    price: 89, oldPrice: 109, badge: null, featured: false,
    sizes: ALL_SIZES, colors: [C.noir, C.blanc, C.beige],
    description: "Un cycliste mi-cuisse, idéal sous une robe ou pour le sport.",
    details: { Matière: "Coton et élasthanne", Coupe: "Mi-cuisse, taille haute", Entretien: "Lavage à 30 °C" },
    images: [],
  },
  {
    slug: "corsaire-essentiel",
    name: "Corsaire Essentiel",
    category: "bas", type: "legging",
    price: 99, oldPrice: null, badge: "Nouveau", featured: false,
    sizes: ALL_SIZES, colors: [C.noir, C.taupe],
    description: "Un corsaire mi-mollet, frais et couvrant.",
    details: { Matière: "Coton et élasthanne", Coupe: "Mi-mollet", Entretien: "Lavage à 30 °C" },
    images: [],
  },

  // ── Culottes ──
  {
    slug: "pack-5-culottes-coton",
    name: "Pack 5 Culottes Coton",
    category: "culottes", type: "culotte",
    price: 149, oldPrice: 189, badge: "Meilleure vente", featured: false,
    sizes: ["S", "M", "L", "XL"], colors: [{ name: "Assortiment doux", hex: [C.blanc.hex, C.beige.hex, C.rose.hex, C.noir.hex, C.gris.hex] }],
    description: "Cinq culottes en coton doux, sans couture apparente. Pour des raisons d'hygiène, les culottes ne sont ni reprises ni échangées.",
    details: { Contenu: "5 culottes", Matière: "Coton", Entretien: "Lavage à 40 °C" },
    images: [],
  },
  {
    slug: "culotte-taille-haute",
    name: "Culotte Taille Haute",
    category: "culottes", type: "culotte",
    price: 59, oldPrice: null, badge: null, featured: false,
    sizes: ["S", "M", "L", "XL"], colors: [C.beige, C.noir, C.blanc],
    description: "Une culotte taille haute couvrante et invisible sous les vêtements près du corps.",
    details: { Matière: "Coton et élasthanne", Entretien: "Lavage à 40 °C" },
    images: [],
  },
];

export const getProduct = (slug) => PRODUCTS.find((p) => p.slug === slug);
export const getCategory = (slug) => CATEGORIES.find((c) => c.slug === slug);
export const productsIn = (slug) => PRODUCTS.filter((p) => p.category === slug);
