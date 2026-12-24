# Fitness Green

Application de nutrition et de sport : journal des repas, photo de repas, scan de codes-barres, recettes, objectifs, courbes, poids, mensurations et séances guidées. Thème clair ou sombre, en vert ou en rose.

## Mettre en ligne

Dans le dépôt : **Settings**, **Pages**, **Deploy from a branch**, branche `main`, dossier `/ (root)`. L'adresse s'affiche en haut de la page après une ou deux minutes.

## Installer sur iPhone

1. Ouvre l'adresse dans Safari.
2. Touche Partager, puis « Sur l'écran d'accueil ».
3. Ouvre l'application par son icône avant de créer ton profil : les données de Safari et celles de l'icône sont séparées.

## Données

Le journal reste sur l'appareil. Dans Profil, « Sauvegarder » crée un fichier à garder, « Restaurer » le recharge, et « Exporter pour un tableur » crée un fichier CSV.

Le scan et la recherche de produits du commerce envoient seulement le code-barres ou les mots cherchés à Open Food Facts. L'image de la caméra reste sur l'appareil.

## Photo de repas

Claude estime les calories d'après une photo. Il faut une clé d'API Claude personnelle, à saisir dans Profil. Elle reste dans le navigateur du téléphone, hors de la sauvegarde et de ce dépôt : ne mets jamais de clé dans les fichiers. La photo réduite est envoyée à l'API Claude, facturée sur le compte de la clé. Utilise une clé dédiée, avec une date d'expiration et un petit crédit.

## Crédits

- Produits du commerce : [Open Food Facts](https://fr.openfoodfacts.org), licence ODbL.
- Lecture des codes-barres : barcode-detector et zxing-wasm (MIT).
- Estimation des repas : SDK Anthropic pour JavaScript (`@anthropic-ai/sdk` 1.25.0, Apache-2.0).
- Police : Geist (OFL).

Les licences sont dans `vendor/`.
