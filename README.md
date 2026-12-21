# Silya — wearsilya.com

Boutique de vêtements féminins pour le Maroc, avec paiement à la livraison. C'est un site statique (HTML, CSS et JS, sans build) hébergé sur Netlify à partir de ce dépôt.

## Pages

| URL | Fichier |
|---|---|
| `/` | `public/index.html` |
| `/collections/<categorie>` (`tout`, `ensembles`, `packs`, `hauts`, `bas`, `culottes`) | `public/collection.html` |
| `/produits/<slug>` | `public/produit.html` |
| `/merci` | `public/merci.html` |
| `/livraison`, `/retours`, `/confidentialite`, `/conditions` | pages légales |

Le fichier `public/_redirects` associe chaque URL propre à son fichier. Seul le dossier `public/` est publié sur le site (voir `wrangler.jsonc`).

## Où modifier quoi

- **Produits et catégories :** `public/assets/js/data.js`. Le mode d'emploi se trouve en haut du fichier.
- **Téléphone, WhatsApp, Instagram, URL Google Sheet :** `public/assets/js/config.js`
- **Couleurs et polices :** les variables en haut de `public/assets/css/style.css`
- **Photos :** déposez-les dans `public/images/produits/`, puis indiquez leurs chemins dans le champ `images` du produit.

## Google Sheet (commandes et newsletter)

1. Créez une Google Sheet vide.
2. Ouvrez Extensions → Apps Script, puis collez le contenu de `google-apps-script/Code.gs`.
3. Cliquez sur Déployer → Nouveau déploiement → Application web. Choisissez *Exécuter en tant que : Moi* et *Accès : Tout le monde*.
4. Copiez l'URL obtenue dans `sheetUrl` (`public/assets/js/config.js`).

Tant que `sheetUrl` est vide, le site fonctionne en **mode démo** : la page de remerciement s'affiche, mais rien n'est enregistré.

## Aperçu local

```
node tools/serve.mjs
```

Ouvrez ensuite http://localhost:4321.

## Panier (prévu)

`openOrder(items)` (`public/assets/js/order.js`) accepte déjà une liste d'articles, et le script Google Sheet enregistre déjà plusieurs articles par commande. Pour ajouter un panier, il suffira de stocker les articles puis d'appeler `openOrder(panier)`.

## Boutique à un seul produit (crop top)

Le site présente actuellement un seul produit : le crop top manches longues.

- **Page produit (lien pour vos publicités)** : wearsilya.com/produits/crop-top-manches-longues, avec le formulaire de commande sur la page
- **Page d'accueil** : présentation générale de la boutique et du produit
- **Prix, offres (titres), couleurs, tailles, textes** : `public/assets/js/crop-top.js`
- **Photos** : `public/images/crop-top/` (originaux dans `source-images/`, non publiés)
- **Revenir à la boutique complète** : mettre `singleProduct: false` dans `public/assets/js/config.js`, dans `public/_redirects` supprimer les 4 lignes « 302 » et réactiver les 2 lignes en commentaire, et remettre l'ancienne page d'accueil (`archive/boutique-complete/index.html`) à la place de `public/index.html`.
