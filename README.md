# Silya — wearsilya.com

Boutique de vêtements féminins pour le Maroc, avec paiement à la livraison. C'est un site statique (HTML, CSS et JS, sans build) hébergé sur Netlify à partir de ce dépôt.

## Pages

| URL | Fichier |
|---|---|
| `/` | `index.html` |
| `/collections/<categorie>` (`tout`, `ensembles`, `packs`, `hauts`, `bas`, `culottes`) | `collection.html` |
| `/produits/<slug>` | `produit.html` |
| `/merci` | `merci.html` |
| `/livraison`, `/retours`, `/confidentialite`, `/conditions` | pages légales |

Le fichier `_redirects` associe chaque URL propre à son fichier.

## Où modifier quoi

- **Produits et catégories :** `assets/js/data.js`. Le mode d'emploi se trouve en haut du fichier.
- **Téléphone, WhatsApp, Instagram, URL Google Sheet :** `assets/js/config.js`
- **Couleurs et polices :** les variables en haut de `assets/css/style.css`
- **Photos :** déposez-les dans `images/produits/`, puis indiquez leurs chemins dans le champ `images` du produit.

## Google Sheet (commandes et newsletter)

1. Créez une Google Sheet vide.
2. Ouvrez Extensions → Apps Script, puis collez le contenu de `google-apps-script/Code.gs`.
3. Cliquez sur Déployer → Nouveau déploiement → Application web. Choisissez *Exécuter en tant que : Moi* et *Accès : Tout le monde*.
4. Copiez l'URL obtenue dans `sheetUrl` (`assets/js/config.js`).

Tant que `sheetUrl` est vide, le site fonctionne en **mode démo** : la page de remerciement s'affiche, mais rien n'est enregistré.

## Aperçu local

```
node tools/serve.mjs
```

Ouvrez ensuite http://localhost:4321.

## Panier (prévu)

`openOrder(items)` (`assets/js/order.js`) accepte déjà une liste d'articles, et le script Google Sheet enregistre déjà plusieurs articles par commande. Pour ajouter un panier, il suffira de stocker les articles puis d'appeler `openOrder(panier)`.
