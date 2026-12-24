# Fitness Green

Application de nutrition et de sport : journal des repas, photo de repas, scan de codes-barres, calendrier, recettes, objectifs, courbes, poids, mensurations et séances guidées. Thème clair ou sombre, en vert ou en rose.

## Mettre en ligne

Dans le dépôt : **Settings**, **Pages**, **Deploy from a branch**, branche `main`, dossier `/ (root)`. L'adresse s'affiche en haut de la page après une ou deux minutes.

## Installer sur iPhone

1. Ouvre l'adresse dans Safari.
2. Touche Partager, puis « Sur l'écran d'accueil ».
3. Ouvre l'application par son icône avant de créer ton profil : les données de Safari et celles de l'icône sont séparées.

## Données

Le journal reste sur l'appareil. Dans Profil, « Sauvegarder » crée un fichier à garder, « Restaurer » le recharge, et « Exporter pour un tableur » crée un fichier CSV.

Le scan et la recherche de produits du commerce envoient seulement le code-barres ou les mots cherchés à Open Food Facts. L'image de la caméra reste sur l'appareil.

## D'où viennent les chiffres

- Dépense au repos : équations de Henry (2005), selon le sexe, l'âge, le poids et la taille.
- Journée : niveaux d'activité 1,4 / 1,6 / 1,8 des repères européens (EFSA, 2013).
- Sport : Compendium 2024 des activités physiques, moins ce que la personne aurait dépensé sans bouger.
- Pas : 100 pas par minute pour une marche à 3 MET (Tudor-Locke), seulement au-delà des pas déjà compris dans la journée.
- Objectifs : l'écart de calories et les protéines s'appuient sur Murphy et Koehler (déficit et muscle, 2021), Morton (protéines, 2018), Iraki (prise de muscle, 2019), ACSM (nutrition et performance, 2016) et l'OMS (activité physique, 2020). Les réglages retenus sont des choix prudents de l'application.
- Vitamines et minéraux : références de l'Anses (2021) selon l'âge et le sexe. Fibres : EFSA (2017). Sucres, graisses saturées et oméga-3 : Anses. Sel : OMS. Un total marqué « ≥ » est incomplet, car un aliment n'a pas la valeur.
- Aliments : table Ciqual 2025 de l'Anses. Les rares aliments absents de la table sont marqués « estimation ».

Ce sont des moyennes, pas un avis médical.

## Pas du téléphone

Une page web n'a pas accès à l'app Santé. Un raccourci iPhone copie le nombre de pas du jour, et le bouton « Coller mes pas » le reprend. Si l'iPhone refuse, le nombre se colle aussi dans le champ, à la main. Les étapes sont dans l'application, à la ligne « Pas ».

## Compte Google

Facultatif. Le journal est copié dans l'espace privé de l'application sur Google Drive (`drive.appdata`), pour le retrouver sur un autre appareil. Il faut un identifiant client OAuth de type « Application Web », avec l'adresse du site comme URI de redirection. Il va dans la constante `GID` de `index.html`. Cet identifiant est public. Le code secret du client ne sert pas et ne doit jamais être mis ici.

L'accès dure une heure, sans serveur : pendant ce temps la copie est automatique, ensuite il faut toucher « Synchroniser ». La clé Claude n'est jamais copiée.

## Photo de repas

Claude estime les calories d'après une photo. Il faut une clé d'API Claude personnelle, à saisir dans Profil. Elle reste dans le navigateur du téléphone, hors de la sauvegarde et de ce dépôt : ne mets jamais de clé dans les fichiers. La photo réduite est envoyée à l'API Claude, facturée sur le compte de la clé. Utilise une clé dédiée, avec une date d'expiration et un petit crédit.

## Crédits

- Aliments : Anses, table de composition nutritionnelle Ciqual 2025, licence ouverte Etalab 2.0, https://ciqual.anses.fr.
- Produits du commerce : [Open Food Facts](https://fr.openfoodfacts.org), licence ODbL.
- Lecture des codes-barres : barcode-detector et zxing-wasm (MIT).
- Estimation des repas : SDK Anthropic pour JavaScript (`@anthropic-ai/sdk` 1.25.0, Apache-2.0).
- Police : Geist (OFL).

Les licences sont dans `vendor/`.
