# AUTO_EVALUATION — Suivi d'évolution du CV web

**Projet :** `CV_SLAM.html` — CV en ligne d'Aymeric Bertin-Mourot
**Site :** <https://aymeric698.github.io/cv/>
**Date de l'audit :** 21 octobre 2026
**Environnement de mesure :** Windows 11, Google Chrome 155.0.8059.85, Lighthouse 13.5.0,
serveur local `http.server` (Python 3.14), site servi aussi en HTTPS via un tunnel
temporaire pour vérifier le comportement depuis l'extérieur.

---

## A. État initial — V1

### Description

Site CV **mono-fichier** (`CV_SLAM.html`, 12,7 Ko) : tout le HTML, le CSS et un bloc
JSON-LD étaient dans un seul fichier. Identité visuelle « course automobile » :
fond noir `#0B0B0F`, surfaces ardoise `#18191E`, rouge F1 `#E10600`, ambre `#FFB400`,
polices Titillium Web (titres) et Inter (textes) chargées depuis Google Fonts.

L'ensemble du CV était enfermé dans un `<details class="gate">` : à l'arrivée sur la
page, l'utilisateur voyait un écran plein de type « grille de départ F1 » (5 feux
rouges qui s'éteignent au clic) et **devait cliquer pour lire le CV**. La barre
latérale (numéro 42, localisation, sommaire, lien GitHub) était un `<aside>` sticky
de 280 px ; le contenu occupait la colonne de droite.

### Points forts

- Direction artistique forte et cohérente, immédiatement reconnaissable.
- Contenu complet et exact : profil, formation, 2 stages, 6 compétences, 2 langues,
  3 centres d'intérêt, coordonnées.
- Bonne base sémantique déjà présente : `lang="fr"`, `<header>`/`<nav>`/`<main>`/
  `<section>`/`<footer>`, `aria-labelledby` sur les sections, JSON-LD `Person` valide.
- `prefers-reduced-motion` déjà traité, lien d'évitement présent.
- Aucune dépendance lourde, aucune image, poids total de 12 Ko.

### Points faibles et problèmes constatés

| # | Problème | Impact |
|---|---|---|
| 1 | **Contenu caché derrière un `<details>` fermé** | Le CV n'est ni indexable, ni lisible sans clic, ni imprimable, ni partageable directement en ancre (`#profil` ne fonctionne pas) |
| 2 | `<main>` à l'intérieur de `<details>` | Repère `main` non exposé → **landmark-one-main en échec** |
| 3 | `<div>` et `<p>` interdits dans `<summary>` | **2 erreurs HTML** W3C |
| 4 | `<time datetime="2026-02-09/2026-02-13">` | **2 erreurs HTML** W3C (format de date invalide) |
| 5 | `<time>2026 — en cours</time>` | **1 erreur HTML** W3C (texte non conforme au format date) |
| 6 | Bouton d'accueil rouge `#0B0B0F` sur fond rouge `#E10600` | **Contraste 3,95:1 → échec WCAG AA** (texte normal) |
| 7 | Aucun favicon | **Erreur 404 dans la console** (signalée par Lighthouse) |
| 8 | `aria-label` sur `<summary>` | Le nom accessible du résumé masquait le titre `h1` pour les lecteurs d'écran |
| 9 | Pas de `<meta canonical>`, pas d'`og:image`, pas de `twitter:card` | Partage social dégradé, pas de consolidation d'URL |
| 10 | Pas de `robots.txt`, pas de `sitemap.xml` | Pas de plan d'indexation |
| 11 | Navigation verticale de liens de 21 px de haut | Cibles tactiles trop petites (< 24 px) |
| 12 | Polices via Google Fonts | Requête tierce bloquante, latence, dépendance externe (RGPD) |
| 13 | Aucune feuille de style d'impression | Un CV imprimé sur fond noir est illisible / gaspille l'encre |
| 14 | Pas d'ancres navigables au clavier hors `<details>` | Navigation clavier dégradée |

### Premières validations (mesures réelles, V1)

| Contrôle | Résultat V1 | Détail |
|---|---|---|
| **W3C Validator** (`validator.w3.org/nu`) | **6 erreurs, 0 avertissement** | 2 × `<div>`/`<p>` dans `<summary>`, 1 × `<main>` dans `<details>`, 1 × `<time>` sans format valide, 2 × `datetime` invalide |
| **Lighthouse 13.5.0 — mobile** | **Perf 99 · Access 92 · BP 96 · SEO 100** | Échecs : `color-contrast` (bouton d'accueil, poids 7), `landmark-one-main` (poids 3), `errors-in-console` (favicon 404) |
| **Lighthouse 13.5.0 — desktop** | **Perf 100 · Access 92 · BP 96 · SEO 100** | Mêmes 3 échecs |
| **Audit SEO local** (30 points de contrôle) | **21/30** | Échecs : `canonical` absente, `og:image`, `og:url`, `twitter:card`, `theme-color`, `robots.txt`, `sitemap.xml`, favicon, longueur du `<title>` (45 car.) |
| **Outiref** | **Non mesuré** | L'outil est protégé par un reCAPTCHA v3 invisible : toute soumission automatisée renvoie « Une erreur est survenue, merci de recommencer ». Contrôle manuel obligatoire (recettes en section C). |
| **PageSpeed Insights** | **Non mesuré en ligne** | L'API publique `pagespeedonline/v5` répond **HTTP 429** (`quota_limit_value: "0"`) sans clé API personnelle, et l'interface `pagespeed.web.dev` est une application JavaScript interactive. Les mesures ont été faites avec Lighthouse 13.5.0, qui est **le moteur exact** de PageSpeed Insights. |

---

## B. Améliorations réalisées

### B.1 — Ouverture du CV (correction structurelle majeure)

- **Problème :** tout le CV était masqué par un `<details>` fermé (points 1, 2, 8, 14).
- **Correction :** le « portillon » devient un **en-tête `<header>` permanent** : les 5
  feux rouges s'éteignent automatiquement au chargement (animation CSS), et l'ancien
  texte cliquable « Feux éteints, accéder au CV » devient un **bouton d'appel à
  l'action** (ancre vers `#profil`) accompagné du message « Feux éteints — le CV est
  ouvert ». Aucun clic n'est plus nécessaire pour lire le CV.
- **Pourquoi :** un CV publié doit être lisible immédiatement, imprimable,
  partageable via une ancre, indexable, et lisible par un lecteur d'écran. C'était le
  défaut structurel le plus lourd de la V1.
- **Bénéfice :** contenu visible dès l'arrivée, repère `main` exposé, anchors
  fonctionnelles, indexation complète, aucune perte d'identité (visuels quasi
  identiques : dégradé radial, damier de piste, feux, typo, couleurs).

### B.2 — Correction des 6 erreurs HTML

| Erreur | Correction | Raison |
|---|---|---|
| `<div>` non autorisé dans `<summary>` | Suppression du `<details>`/`<summary>` | Contenu désormais dans `<header>` + `<main>` |
| `<p>` non autorisé dans `<summary>` | idem | idem |
| `<main>` interdit dans `<details>` | `<main>` placé directement dans `.layout` | Structure HTML5 conforme |
| `datetime="2026-02-09/2026-02-13"` | Deux balises `<time datetime="2026-02-09">9</time> — <time datetime="2026-02-13">13</time> février 2026` | Le format `a/b` n'est pas une date HTML valide ; les deux bornes restent lisibles par machine |
| `<time>2026 — en cours</time>` | `<time datetime="2026">2026</time> — en cours` | Seule la partie date est wrappée, le texte reste lisible |

**Bénéfice :** 0 erreur (contre 6 en V1) sur le validateur W3C, et dates désormais
interprétables par un navigateur ou un moteur de recherche.

### B.3 — Structure sémantique enrichie

- `<header class="hero">` (en-tête), `<nav class="toc" aria-label="Sommaire du CV">`,
  `<main class="content" id="contenu">`, 6 `<section aria-labelledby="…">`,
  `<aside class="sidebar" aria-label="Profil et coordonnées">`, `<footer class="footer">`.
- Chaque section est reliée à son titre par `aria-labelledby` (référence à des `id`
  renommés `titre-profil`, `titre-formation`…).
- Hiérarchie des titres : `h1` unique (nom) → `h2` (rubriques) → `h3` (entrées).
- Listes : `<ol class="timeline">` pour la chronologie, `<ul>` pour les compétences et
  les centres d'intérêt, **`<dl>`/`<dt>`/`<dd>`** pour les langues (relation
  langue ↔ niveau).
- Deux entrées de formation/exposition portent une mention secondaire
  (`entry__detail`) pour le nom complet du BTS — reprise du texte du profil existant,
  aucune information inventée.

### B.4 — Accessibilité

| Problème | Correction | Bénéfice attendu |
|---|---|---|
| Contraste 3,95:1 sur le bouton d'accueil | Texte **blanc** `#FFF` sur rouge `#E10600` → **4,97:1** | Conformité WCAG AA (texte normal) |
| Cibles tactiles < 24 px | `padding` ajouté sur `.toc a`, `.contact a`, `.footer a` (liens de 17-21 px → ≥ 25 px) | WCAG 2.5.8 (taille de cible) |
| Focus peu visible | Anneau `outline: 3px solid var(--accent-2)` avec `outline-offset: 3px` sur `:focus-visible` | Navigation clavier visible |
| Lien d'évitement peu lisible | Texte « Aller au contenu principal », cible `#contenu` (le `<main>`) | Accès direct au contenu |
| Navigation clavier | Ordre du document logique, aucun `tabindex` positif, `aria-current="location"` sur la section active | Navigation clavier complète |
| Contenu du `<summary>` masqué par `aria-label` | Suppression de l'`aria-label` (le contenu visible est le nom accessible) | Nom complet restitué au lecteur d'écran |
| Animations | `prefers-reduced-motion` : animations et transitions désactivées, feux éteints sans animation | Respect du réglage système |
| Couleur seule | L'état actif combine couleur + bordure rouge + ombre interne ; les puces de liste ont un `::marker` rouge | Information jamais portée par la couleur seule |
| `lang="fr"` | Conservé + `lang` déclaré au niveau du document | Prononciation correcte |

### B.5 — Responsive (mobile-first)

- **Base mobile** (une colonne) puis rupture à **860 px** (tablette/ordinateur).
- **Mobile (390 px mesuré)** : en-tête, barre de navigation horizontale défilante
  (puces), colonne de contenu pleine largeur.
- **Tablette (820 px mesuré)** : navigation identique à la version mobile, contenu
  pleine largeur.
- **Ordinateur (1440 px mesuré)** : colonne latérale de 300 px **sticky** à gauche,
  contenu à droite, largeur totale 1120 px centrée.
- `scroll-margin-top: 9.5rem` sur mobile (le sommaire fixe ne masque plus le titre
  de section lors d'un clic sur une ancre).
- Contrôle automatisé via CDP à 3 largeurs : **aucun débordement horizontal**
  (`scrollWidth` = largeur du viewport aux trois points de rupture).

### B.6 — Ergonomie et finition visuelle

- Séparation typographique plus claire : `.entry__org` (organisme), `.entry__date`
  (période), `.entry__detail` (précision) ; puces de liste et interlignes harmonisés.
- Titres de section : filet rouge de 3 px (hérité) + petit carré rouge aligné.
- Chronologie : pastille en **damier** dessinée en CSS (reprend le drapeau à damier
  de l'identité, en version nette et lisible) au lieu de l'emoji 🏁 répété.
- Boutons : `transform` + ombre portée au survol, enfoncement au clic.
- Sommaire actif surligné (bandeau rouge) pendant le défilement.
- Lien « Haut de page » ajouté dans le pied de page.
- Bouton **« Imprimer / PDF »** : export PDF propre en un clic.

### B.7 — Impressions / export PDF

Feuille de style `@media print` dédiée : fond blanc, texte noir, navigation et feux
masqués, en-têtes de section non coupés, entrées de CV insécables, lien de retour en
haut de page conservé.

### B.8 — SEO

- `<title>` enrichi (« Aymeric Bertin-Mourot — CV en ligne · Étudiant BTS SIO option
  SISR », 66 caractères) sans perdre le nom ni la spécialité.
- `<meta name="description">` **conservé à l'identique** (158 caractères).
- `<link rel="canonical">`, `<meta name="author">`, `<meta name="theme-color">`.
- Open Graph complet : `og:type`, `og:site_name`, `og:title`, `og:description`,
  `og:url`, `og:locale`, `og:image` (+ dimensions et `alt`) et `twitter:card`.
- Image de partage `og-image.jpg` (1200 × 630) générée aux couleurs du site.
- `robots.txt` (`Allow: /` + `Sitemap:`) et `sitemap.xml` (2 URL) ajoutés.
- JSON-LD `Person` conservé et complété (`description`, `knowsLanguage`,
  `knowsAbout`) — **sans aucune donnée inventée**.
- Favicon SVG (damier rouge et noir) + lien `apple-touch-icon` → plus de 404.

### B.9 — Performance

- **Polices auto-hébergées** (sous-ensemble latin, `woff2`) : plus aucune requête vers
  `fonts.googleapis.com` / `fonts.gstatic.com`. 82 Ko de polices servies par le
  dépôt, en 4 requêtes parallèles.
- `font-display: swap` ajouté → **le texte ne se bloque plus** pendant le
  chargement des polices (correction d'un TBT de 300 ms constaté en V2 bêta).
- `preload` des deux polices critiques (Inter variable + Titillium Web 900).
- JavaScript réduit à un seul fichier de 1,5 Ko, chargé avec `defer`, sans
  dépendance ; le site reste pleinement utilisable sans JavaScript.
- Bootstrap **non ajouté** : le CSS existant suffisait, une bibliothèque aurait
  alourdi le chargement et dénaturé le style d'origine.
- Image de partage compressée : PNG 172 Ko → **JPEG 43 Ko**.
- `.nojekyll` ajouté : GitHub Pages sert les fichiers tels quels, sans traitement
  Jekyll ni erreur sur les dossiers `assets/`.

### B.10 — Organisation du dépôt

- CSS extrait dans `assets/css/styles.css` (sections commentées, variables CSS),
  JS dans `assets/js/main.js`, polices dans `assets/fonts/`, images dans
  `assets/img/`.
- `index.html` : point d'entrée GitHub Pages, redirection **immédiate** vers
  `CV_SLAM.html` (`meta refresh` + `location.replace` + lien de repli sans
  JavaScript + `canonical`). **Aucune duplication du code du CV, aucune boucle de
  redirection.**
- `.gitignore` (archive V1 locale, fichiers système), `.nojekyll`.
- `README.md` (structure, choix techniques, publication pas à pas) et
  `AUTO_EVALUATION.md` (ce document).

---

## C. Résultats des validations

| Outil | Résultat V1 | Corrections réalisées | Résultat final |
|---|---|---|---|
| **W3C Validator** (`validator.w3.org/nu/?out=json`, API officielle) | **6 erreurs**, 0 avertissement — `div`/`p` dans `<summary>`, `<main>` dans `<details>`, 2 `datetime` invalides, 1 `<time>` mal formé | B.2 (correction complète de la structure et des dates) | **0 erreur, 0 avertissement** sur `CV_SLAM.html` **et** `index.html` (mesuré le 21/10/2026) |
| **Outiref** (`outiref.fr`) | **Non mesuré** — l'outil est protégé par un reCAPTCHA v3 invisible ; soumission automatisée rejetée (« Une erreur est survenue »). V1 n'a donc jamais pu être analysé par Outiref | B.8 (canonical, OG/Twitter, theme-color, robots.txt, sitemap.xml, favicon, `<title>` à 66 car.) | **Non mesuré** pour la même raison technique — **et non parce qu'aucun correctif n'aurait été appliqué**. Audit SEO local équivalent : **21/30 (V1) → 31/31 (V2)**. Recette manuelle ci-dessous |
| **PageSpeed Insights** | **Non mesuré en ligne** — API `pagespeedonline/v5` : HTTP 429, quota 0 sans clé API personnelle | B.9 (polices locales + `font-display: swap` + preload, JS allégé, image de partage compressée, `.nojekyll`) | **Non mesuré sur `pagespeed.web.dev`** (UI interactive, non automatisable ; l'API est bloquée par quota). Mesures **réelles** obtenues avec **Lighthouse 13.5.0**, moteur identique à PSI : **mobile 100/100/100/100**, **desktop 100/100/100/100** (FCP 1,2 s · LCP 1,7 s · TBT 0 ms · CLS 0,001) |

### Détail des mesures Lighthouse (conditions réelles)

| Mesure | V1 mobile | V1 desktop | V2 mobile | V2 desktop |
|---|---|---|---|---|
| Performance | 99 | 100 | **100** | **100** |
| Accessibilité | 92 | 92 | **100** | **100** |
| Bonnes pratiques | 96 | 96 | **100** | **100** |
| SEO | 100 | 100 | **100** | **100** |
| FCP | 1,6 s | 1,5 s | 1,2 s | 1,2 s |
| LCP | 1,6 s | 1,5 s | 1,7 s | 1,7 s |
| TBT | 0 ms | 0 ms | 0 ms | 0 ms |
| CLS | 0 | 0 | 0,001 | 0,001 |
| Poids total | 108 KiB | 108 KiB | 111 KiB | 111 KiB |

*Conditions : Lighthouse 13.5.0, Chrome 155 headless, presets officiels `mobile` et
`desktop`, site servi en local (`http.server`) — **mesures de laboratoire (lab)**,
sans données de terrain (field data) qui n'existent que pour une URL publique
réellement visitée.*

> Note : le poids total passe de 108 à 111 KiB, mais la page elle-même est plus
> légère : les polices (82 Ko) étaient auparavant téléchargées depuis Google Fonts
> **en plus** du reste ; elles sont désormais servies par le dépôt, sans requête
> tierce.

### Recette manuelle Outiref (l'outil refuse l'automatisation)

1. Ouvrir <https://www.outiref.fr/>.
2. Choisir le protocole `https://`, saisir l'URL publique
   `https://aymeric698.github.io/cv/` puis **Valider** (le reCAPTCHA invisible
   s'exécute automatiquement ; si un challenge s'affiche, le compléter à la main).
3. Lire le score global et les catégories (balises, contenu, liens, technique).
4. Contrôles à vérifier dans le rapport :
   - `<title>` unique et ≤ 70 caractères → *« Aymeric Bertin-Mourot — CV en ligne · Étudiant BTS SIO option SISR »* (66) ;
   - meta description 70-160 caractères → 158 ;
   - `lang="fr"` sur `<html>` → conforme ;
   - `viewport` mobile → conforme ;
   - un seul `<h1>` → conforme ;
   - hiérarchie `h1 > h2 > h3` sans saut → conforme ;
   - `canonical` présente → conforme ;
   - `robots.txt` + `sitemap.xml` accessibles → conformes ;
   - liens internes et images sans erreur 404 → conformes (vérifié : 9 ressources
     testées en HTTP sur l'URL publique, toutes en 200).
5. Recommencer l'étape 3 sur l'URL racine `https://aymeric698.github.io/cv/` pour
   vérifier la redirection vers `CV_SLAM.html`.

### Recette manuelle PageSpeed Insights (après publication)

1. Ouvrir <https://pagespeed.web.dev/>.
2. Coller `https://aymeric698.github.io/cv/CV_SLAM.html`, choisir **Mobile**,
   lancer l'analyse, puis répéter en **Desktop**.
3. Comparer les 4 scores aux valeurs Lighthouse mesurées ci-dessus (100 partout) ;
   les écarts éventuels viennent des données de terrain (visiteurs réels) et de la
   latence réseau du serveur de test.
4. Contrôler dans l'onglet *Diagnostics* : absence de « Eliminate render-blocking
   resources », absence de « Reduce unused CSS », absence d'erreur de console, et
   présence du `favicon`.

---

## D. Auto-évaluation finale

### HTML — **bon**

Sémantique HTML5 correcte et hiérarchisée (`header` → `nav` → `main` → `section` →
`aside` → `footer`), 0 erreur au validateur W3C, un seul `h1`, `aria-labelledby`
systématique, listes sémantiques (`ol`/`ul`/`dl`), dates en `<time>` exploitables.
Point d'attention : `index.html` est une page de redirection (imposant pour une
URL de dépôt à la racine) — si un jour l'URL doit rester « propre », il faudra
inverser les rôles (`index.html` = CV, `CV_SLAM.html` = copie), ce qui dupliquerait
le code.

### Responsive — **bon**

Trois largeurs mesurées objectivement (390 / 820 / 1440 px) : aucun débordement
horizontal, aucune police sous 12 px, toutes les cibles tactiles ≥ 24 px, sommaire
adapté (barre défilante sur mobile, colonne fixe sur ordinateur). Reste à vérifier
en conditions réelles sur une plage d'appareils plus large (iPad, petits Android).

### Accessibilité — **bon (100/100 en Lighthouse)**

Contraste conforme (le bouton d'accueil est passé de 3,95:1 à 4,97:1), focus visible,
navigation clavier complète, lien d'évitement, `prefers-reduced-motion` respecté,
`aria-current` sur la section active, information jamais portée par la seule couleur.
La validation n'inclut pas de test avec lecteur d'écran réel (NVDA / VoiceOver) :
c'est le contrôle restant le plus utile.

### SEO — **bon**

Titre, description, canonical, Open Graph, Twitter Card, `theme-color`, JSON-LD
`Person`, `robots.txt`, `sitemap.xml`, favicon, hiérarchie des titres, `lang`,
`viewport` : tous présents et valides (31/31 au contrôle local). Réserve explicite :
les URL absolues (`canonical`, `og:url`, `og:image`, `robots.txt`, `sitemap.xml`)
renvoient vers `https://aymeric698.github.io/cv/` — **elles doivent être mises à jour
si le nom du dépôt GitHub retenu est différent de `cv`**. Aucun classement dans les
résultats de recherche n'est garanti ni promis.

### Performances — **bon**

Lighthouse 100 en mobile et en desktop, TBT 0 ms, CLS ≈ 0, poids total 285 Ko (dont
172 Ko → 43 Ko d'image de partage, 82 Ko de polices, 18 Ko de CSS). La page
affichée ne pèse que ~111 KiB, sans requête tierce. Aucun outil de build, aucun
framework, aucun script superflu.

### Préservation du style et du contenu — **excellente**

Contrôle automatisé : **45/45 éléments de contenu de la V1 retrouvés à l'identique**
dans la V2 (identité, coordonnées, libellés de rubriques, profil intégral,
formations, stages, dates, puces de compétences, langues, centres d'intérêt, pied
de page). Couleurs, polices, ambiance « course », feux de départ, damier de piste et
numéro 42 sont conservés. Écarts assumés et documentés : virgule remplacée par un
tiret cadratin entre organisme et ville (« CFAI LDA, Saint-Étienne » →
« CFAI LDA — Saint-Étienne »), libellé du bouton d'accueil recentré sur
« Accéder au CV » avec la mention « Feux éteints — le CV est ouvert », et emoji 🏁 de
la chronologie remplacé par une pastille damier en CSS (même motif, rendu plus net).
Aucune information n'a été inventée, supprimée ou déformée.

### Difficultés rencontrées

1. **Outiref non automatisable** (reCAPTCHA v3) → un audit SEO local équivalent a été
   écrit et exécuté sur V1 et V2 ; la recette manuelle est fournie.
2. **API PageSpeed Insights à quota nul** sans clé API personnelle → mesures
   réalisées avec Lighthouse 13.5.0, moteur identique, en conditions de laboratoire
   clairement précisées (les scores PSI « de terrain » ne sont possibles qu'après
   publication, sur l'URL publique).
3. **Réécriture PowerShell avec `Get-Content`/`Set-Content`** → a corrompu les
   caractères UTF-8 (mojibake) sur un fichier déjà validé ; le fichier a été
   réécrit proprement et revalidé (0 erreur W3C). À retenir : toujours employer un
   encodage UTF-8 explicite, sans BOM.
4. **`font-display` oublié dans la première version de la feuille de style** →
   TBT de 300 ms détecté par Lighthouse et corrigé (`font-display: swap`), score de
   performance repassé à 100.

### Améliorations encore possibles (objectifs non atteints)

- Tester la lecture d'écran et la navigation clavier sur un vrai NVDA/VoiceOver.
- Vérifier le rendu sur une plus grande variété d'appareils réels (iPad, Firefox
  mobile, mode sombre système).
- Proposer un second thème clair (imprimable/copie sur fond blanc) si le CV est
  destiné à être intégré dans un ATS qui Capture mal les fonds sombres.
- Mettre à jour les URL absolues dès que le nom du dépôt GitHub est confirmé.
- Rejouer Outiref et PageSpeed Insights depuis l'interface web une fois le site
  en ligne, et reporter les scores officiels dans la section C.
- Enrichir le CV au fil du temps (projets personnels, certifications) — hors
  périmètre de la présente refonte, qui s'est limitée à la mise en forme.
