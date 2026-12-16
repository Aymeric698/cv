# AUTO_EVALUATION — Suivi d'évolution du CV web

**Projet :** `CV_SLAM.html` — CV en ligne d'Aymeric Bertin-Mourot  
**Site public :** <https://aymeric698.github.io/cv/>  
**Dépôt :** `https://github.com/Aymeric698/cv.git` (`main`, `origin`)  
**Date de l'audit final :** 16 décembre 2026  
**Environnement de mesure final :** Windows 11, navigateur Chromium piloté (HeadlessChromium 158.0.8127.107), Lighthouse 13.8.0 via PageSpeed Insights, Lighthouse intégré au navigateur local, validateur Nu du W3C et validateur CSS Jigsaw du W3C.

---

## 0. Historique des versions

| Version | Commit | Date | État |
|---|---|---|---|
| **V1** | avant publication | 21/10/2026 | CV mono-fichier, contenu masqué derrière un `<details class="gate">`, 6 erreurs W3C. Mesures historiques conservées en section A. |
| **V2** | `6e479dd` | 16/12/2026 (publié) | Première publication GitHub Pages : fichiers séparés, portillon supprimé, SEO et accessibilité corrigés. Snapshot archivé dans `_archive/v2_before_refonte/` (ignoré par Git). |
| **V3 — refonte finale** | `259e7e1` | 16/12/2026 | Refonte F1 complète conservant 100 % du contenu : décor circuit/carbone/feux, composants en cartes, responsive, accessibilité et validations renforcées. C'est la version analysée en sections C et D. |
| **V4 — paddock** | `2661e12`, `c1988be`, `0176040` | 16/12/2026 | Évolution esthétique « Le paddock de ma carrière » : laissez-passer de stand, timing tower, fiches monoplace, pit lane, jauges de tableau de bord et animations composables. **Aucune ligne du HTML modifiée** (hash `b1b16755…` identique à V3). |

---

## A. État initial — V1 (historique)

### Description

Site CV **mono-fichier** (`CV_SLAM.html`, 12,7 Ko) : tout le HTML, le CSS et un bloc JSON-LD étaient dans un seul fichier. Identité visuelle « course automobile » : fond noir `#0B0B0F`, surfaces ardoise `#18191E`, rouge F1 `#E10600`, ambre `#FFB400`, polices Titillium Web (titres) et Inter (textes) chargées depuis Google Fonts.

L'ensemble du CV était enfermé dans un `<details class="gate">` : à l'arrivée sur la page, l'utilisateur voyait un écran plein de type « grille de départ F1 » (5 feux rouges qui s'éteignent au clic) et **devait cliquer pour lire le CV**. La barre latérale (numéro 42, localisation, sommaire, lien GitHub) était un `<aside>` sticky de 280 px ; le contenu occupait la colonne de droite.

### Points forts de V1

- Direction artistique forte et cohérente, immédiatement reconnaissable.
- Contenu complet et exact : profil, formation, 2 stages, compétences, langues, centres d'intérêt.
- Bonne base sémantique déjà présente : `lang="fr"`, `<header>`/`<nav>`/`<main>`/`<section>`/`<footer>`, `aria-labelledby` sur les sections, JSON-LD `Person`.
- `prefers-reduced-motion` déjà traité, lien d'évitement présent.
- Aucune dépendance lourde, aucune image, poids total de 12 Ko.

### Points faibles et problèmes constatés en V1

| # | Problème | Impact |
|---|---|---|
| 1 | **Contenu caché derrière un `<details>` fermé** | Le CV n'était ni indexable, ni lisible sans clic, ni imprimable, ni partageable directement en ancre |
| 2 | `<main>` à l'intérieur de `<details>` | Repère `main` non exposé → `landmark-one-main` en échec |
| 3 | `<div>` et `<p>` interdits dans `<summary>` | 2 erreurs HTML W3C |
| 4 | `<time datetime="2026-02-09/2026-02-13">` | 2 erreurs HTML W3C (format de date invalide) |
| 5 | `<time>2026 — en cours</time>` | 1 erreur HTML W3C (texte non conforme au format date) |
| 6 | Bouton d'accueil rouge `#0B0B0F` sur fond rouge `#E10600` | Contraste 3,95:1 → échec WCAG AA |
| 7 | Aucun favicon | Erreur 404 dans la console |
| 8 | `aria-label` sur `<summary>` | Le nom accessible masquait le titre `h1` |
| 9 | Pas de `<meta canonical>`, pas d'`og:image`, pas de `twitter:card` | Partage social dégradé, URL non consolidée |
| 10 | Pas de `robots.txt`, pas de `sitemap.xml` | Pas de plan d'indexation |
| 11 | Navigation verticale de liens de 21 px de haut | Cibles tactiles trop petites |
| 12 | Polices via Google Fonts | Requête tierce bloquante, latence, dépendance externe |
| 13 | Aucune feuille de style d'impression | CV imprimé sur fond noir illisible |
| 14 | Pas d'ancres navigables hors `<details>` | Navigation clavier dégradée |

### Premières validations (mesures réelles, V1)

| Contrôle | Résultat V1 | Détail |
|---|---|---|
| **W3C Nu** | **6 erreurs, 0 avertissement** | `div`/`p` dans `<summary>`, `<main>` dans `<details>`, `datetime` invalides, `<time>` mal formé |
| **Lighthouse 13.5.0 — mobile** | **Perf 99 · Access 92 · BP 96 · SEO 100** | Échecs : `color-contrast`, `landmark-one-main`, `errors-in-console` |
| **Lighthouse 13.5.0 — desktop** | **Perf 100 · Access 92 · BP 96 · SEO 100** | Mêmes 3 échecs |
| **Audit SEO local** (30 points) | **21/30** | Absence de canonical, OG/Twitter, theme-color, robots.txt, sitemap.xml, favicon ; titre trop court |
| **Outiref / PageSpeed (en V1)** | **Non mesurés à l'époque** | Outiref : reCAPTCHA ; API PSI : HTTP 429. Les deux outils ont finalement été exécutés en V3 via l'interface web (section C). |

---

## B. Améliorations réalisées

### B.1 — Ouverture du CV (V2, correction structurelle majeure)

Le « portillon » est devenu un **en-tête `<header>` permanent** : les 5 feux s'éteignent automatiquement au chargement, le clic n'est plus nécessaire, le repère `main` est exposé, les ancres fonctionnent et le contenu est imprimable et indexable. L'identité visuelle (feux, damier, couleurs, numéro 42) a été conservée.

### B.2 — Correction des 6 erreurs HTML (V2)

`<details>`/`<summary>` supprimés ; `<main>` placé directement dans `.layout` ; la plage de stage est exprimée avec deux `<time datetime>` valides ; `<time datetime="2026">2026</time> — en cours`. Résultat W3C : **0 erreur**.

### B.3 — Structure sémantique (V2, renforcée en V3)

`<header class="hero">`, `<nav class="toc" aria-label="Sommaire du CV">`, `<main id="contenu">`, 6 `<section aria-labelledby="…">`, `<aside class="sidebar">`, `<footer class="footer">`. Hiérarchie `h1` unique → `h2` → `h3`. Listes `<ol>`/`<ul>` et relations langue ↔ niveau avec `<dl>`/`<dt>`/`<dd>`.

### B.4 — Accessibilité

Contraste corrigé, cibles tactives ≥ 24 px, anneau de focus visible, lien d'évitement, `aria-current="location"` sur la section active, `prefers-reduced-motion` respecté, information jamais portée par la seule couleur, `lang="fr"`.

### B.5 — Responsive

Base mobile une colonne, ruptures à **700 px** et **1020 px** en V3 : sommaire défilant sur mobile/tablette, barre latérale sticky de 300 px sur grand écran, grilles 2 colonnes pour compétences/langues et 3 colonnes pour les centres d'intérêt. Aucun débordement horizontal du document (`scrollWidth` = `clientWidth`). Les seuls éléments hors cadre sont des décorations voulues (glows, tracé SVG, lien d'évitement masqué hors écran).

### B.6 — Ergonomie et impression

Sommaire actif au scroll, bouton « Imprimer / PDF », retour en haut de page, cartes et badges, chronologie à pastille damier. Feuille `@media print` : fond blanc, texte noir, navigation et feux masqués, sections non coupées.

### B.7 — SEO (V2, conservé en V3)

`<title>` actuel (67 caractères, 12 mots) : *Aymeric Bertin-Mourot | CV BTS SIO SISR - Profil Systèmes & Réseaux*. Meta description conservée à l'identique (158 caractères), canonical, `theme-color`, `robots`, Open Graph complet avec `og:image` (1200 × 630, 43 Ko), Twitter Card, JSON-LD `Person`, favicon SVG, `robots.txt`, `sitemap.xml`.

### B.8 — Performance

Polices auto-hébergées en `woff2` (82 Ko au total), `font-display: swap`, JS unique de 2,1 Ko chargé avec `defer`, sans dépendance ni framework, image de partage compressée, `.nojekyll`, aucun script bloquant. Trace navigateur : **0 tâche > 50 ms** sur 3,65 s après chargement (la trace ne calcule pas LCP/INP/CLS).

### B.9 — Organisation du dépôt

`assets/css/styles.css`, `assets/js/main.js`, `assets/fonts/`, `assets/img/`, `index.html` (redirection immédiate vers `CV_SLAM.html`, sans duplication ni boucle), `.gitignore`, `.nojekyll`, `README.md`, `AUTO_EVALUATION.md`. Snapshot V1/V2 local archivé hors Git.

### B.10 — Refonte V3 (16 décembre 2026)

**Objectif :** conserver tout le contenu et l'identité F1, mais transformer un CV « plat » en une page riche, décoration incluse, sans sacrifier lisibilité, performance ni accessibilité.

- **HTML** : refonte intégrale de `CV_SLAM.html` (28 974 octets). Comptage vérifié : 1 `h1`, 1 `main`, 1 `nav`, 1 `header`, 1 `footer`, 6 `section`, 6 `h2`, 13 `h3`. Décor SVG en ligne (tracé de circuit), feux de départ, télémétrie, cartes, badges et barres de niveau.
- **CSS** : `assets/css/styles.css` (36 452 octets) réorganisé en 15 sections commentées : jetons de couleur (`#E10600`, `#FFB400`), fond multicouche (dégradé, damier, trame carbone, lueurs, circuit), composants, responsive, impression, mouvement réduit. Correction du `<dl>` englobant remplacé par un `<div class="lang-grid">` avec un `<dl>` local par carte. Suppression des déclarations non standard `text-stroke` et `paint-order` ; conservation de `-webkit-text-stroke` uniquement dans `@supports not (...)`.
- **Accessibilité** : après un premier Lighthouse local à 96 en accessibilité, le seul échec était le monogramme rouge du pied de page (contraste 3,9:1 sur fond `#0d0d10`). La couleur est passée à `#ff625a` (**6,6:1**) ; Lighthouse final : **100/100**.
- **Contenu** : contrôle automatisé de présence de tous les éléments de `CV.md`, sans invention. Suppression d'éléments qui n'existaient pas dans la source (`42152`, `addressRegion: Loire`, `Mobilité`, pourcentages annoncés dans les `aria-label`) et retour au libellé exact « En acquisition ». Aucun `tel:`, aucun `mailto:`, aucune adresse postale.
- **JS** : `assets/js/main.js` (2 106 octets) relu et conservé : scrollspy, bouton d'impression, reveals désactivés si `prefers-reduced-motion`.
- **Itérations** : commit `259e7e1` poussé sur `main` sans force-push, puis vérification du build GitHub Pages et des ressources en ligne.

### B.11 — Évolution V4 : « Le paddock de ma carrière » (16 décembre 2026)

**Objectif :** faire évoluer l'identité graphique sans refonte ni perte de structure. Le fichier `CV_SLAM.html` n'a **pas été modifié** : son hash Git reste `b1b16755debbbbe45623085914ed3e28438ef961`, identique à celui de V3. Toutes les améliorations sont dans `assets/css/styles.css` uniquement.

- **Étape 1 — ambiance GP** (`2661e12`) : mur de stands et kerb en fond, tracé de circuit animé, feux et télémétrie renforcés, boutons avec effet de passage en piste ; sidebar façon laissez-passer de paddock et sommaire avec repère de secteur ; séparateurs de sections en kerb.
- **Étape 2 — fiches monoplace** (`c1988be`) : cartes avec coin technique et ligne de diagnostic au survol, barres de compétences enfin reliées à leur valeur réelle (`--level`), compteurs de langues gradués, chronologie façon pit lane, témoins lumineux et plaque de numéro dans le pied de page.
- **Étape 3 — animations composables** (`0176040`) : les feux et le tracé utilisent désormais `opacity`/`transform` au lieu d'animer `box-shadow`/`background`/`stroke-dashoffset`. Le comportement `prefers-reduced-motion` reste respecté et l'impression masque les décorations.
- **Contrôles après chaque étape** : 21/21 marqueurs de contenu présents, `h1`=1, `h2`=6, `h3`=13, `section`=6, aucun `tel:`/`mailto:`, 0 erreur console, aucun débordement horizontal mesuré à 360, 768, 985 et 1280 px, scrollspy et focus toujours actifs.
- **Push** : trois commits successifs poussés sans force-push ; deux resets réseau temporaires retentés avec succès, historique préservé.

---

## C. Résultats des validations (mesures réelles)

| Outil | V1 | V2 | V3 | **V4 finale (16/12/2026)** |
|---|---|---|---|---|
| **W3C Nu — `CV_SLAM.html`** | 6 erreurs | 0 erreur | 0 message | **0 message** (revalidation le 16/12/2026) |
| **W3C Nu — `index.html`** | absent | 0 erreur | 0 message | **0 message** (revalidation le 16/12/2026) |
| **W3C CSS Jigsaw (`css3svg`)** | non applicable | — | 6 erreurs / 43 avertissements | **12 erreurs / 43 avertissements**, tous attribuables au profil obsolète du validateur (détail ci-dessous) |
| **Lighthouse local (URL publique)** | 99 / 92 / 96 / 100 | 100 / 100 / 100 / 100 | 100 / 100 / 100, 0 échec | **Accessibilité 100 · Bonnes pratiques 100 · SEO 100, 0 échec** |
| **Outiref (interface web)** | non mesuré | non mesuré | 13:10:33, Titre 5/5, Meta 4/5 | **Audit réalisé le 16/12/2026 à 13:55:05 : Titre 5/5, Meta description 4/5 (9/10 étoiles), structure Hn conforme** |
| **PageSpeed Insights (interface web)** | non mesuré | non mesuré | 13:08:37, 100/100/100/100 | **100 / 100 / 100 / 100 sur mobile ET desktop** (rapport du 16/12/2026 14:04:52) ; diagnostic « animations non composées » supprimé |
| **GitHub Pages** | non publié | publié | Build `built` sur `259e7e1` | **Build `built` sur `2e92e69`, `error: null`** (14:04 local), redirection racine 200, ressources en HTTP 200 |

### Détail W3C CSS — 12 erreurs « faux positifs »

Le validateur Jigsaw utilise le profil `css3svg`, antérieur à CSS Color/UI modernes. Il signale :

| Ligne | Propriété | Valeur | Pourquoi ce n'est pas une erreur réelle |
|---|---|---|---|
| 90 | `clip-path` | `inset(50%)` | Standard CSS Shapes/Masking, pris en charge par les navigateurs modernes |
| 103, 113, 127, 552, 982, 1101, 1137, 1159, 1180, 1187 | `pointer-events` | `none` | Propriété SVG/UI standard, utilisée pour rendre les décorations non interactives |
| 158 | `mask-image` | `linear-gradient(...)` | Standard CSS Masking, utilisé pour fondre le dégradé de grille |

Les 43 avertissements sont des extensions `-webkit-*` et l'usage de variables CSS non vérifiables statiquement par ce vieux profile. Aucune correction aveugle n'a été appliquée : ces propriétés sont valides et testées en navigateur (Lighthouse/PSI 100). L'erreur `stroke-dashoffset` présente en V4 intermédiaire a disparu après conversion de l'animation du tracé en `opacity`. Les déclarations réellement non standard (`text-stroke`, `paint-order`) ont, elles, été supprimées.

### Détail Outiref (audit public)

- URL auditée : `https://aymeric698.github.io/cv/CV_SLAM.html` — **HTTP 200**, HTTP/2, `content-length: 28974`. Audit final V4 du 16/12/2026 à 13:55:05, sur un HTML identique à celui de V3 (hash inchangé `b1b16755…`).
- **Structure Hn relevée :** `h1` *Aymeric Bertin-Mourot* ; `h2` Profil, Formation, Expérience professionnelle, Compétences, Langues, Centres d'intérêt ; `h3` sous Formation, Expérience, Compétences et Centres d'intérêt. Un seul `h1`, hiérarchie sans saut.
- Titre : 67 caractères / 12 mots, 569 px → « bonne longueur » ; **5 étoiles**.
- Meta description : 158 caractères / 23 mots → **4 étoiles** (Outiref suggère 200–300 signes, ce qui contredirait la consigne de concision et la description existante conservée).
- Autres contrôles : `meta robots` `index, follow, max-image-preview:large`, canonical vers l'URL publique, 11 liens (9 internes, 2 externes), pas de `hreflang`, pas de meta `keywords` (sans pénalité, Outiref rappelant son intérêt quasi nul), « aucune image dans la page » car le décor est en CSS/SVG et l'image Open Graph n'est pas une `<img>` visible.
- Remarque Outiref : l'URL `CV_SLAM.html` contient un tiret bas, déconseillé pour les séparateurs de mots. Le nom de fichier est conservé volontairement : c'est celui exigé par le sujet et déjà lié par les ancres existantes.
- **Important :** les tentatives d'automatisation API avaient échoué (reCAPTCHA v3) ; l'audit a finalement été obtenu en pilotant l'interface web dans un navigateur, avec la case « ne pas mémoriser cet audit » cochée. Aucune réécriture manuelle du score n'a été faite.

### Détail PageSpeed Insights (interface web officielle)

L'API publique `pagespeedonline/v5` renvoie **HTTP 429** (quota épuisé) sans clé personnelle ; l'interface `pagespeed.web.dev` a donc été utilisée directement dans le navigateur.

| Mesure | Mobile (Moto G Power, 4G lente) | Desktop (émulation ordinateur) |
|---|---:|---:|
| Performances | **100** | **100** |
| Accessibilité | **100** | **100** |
| Bonnes pratiques | **100** | **100** |
| SEO | **100** | **100** |
| First Contentful Paint | 0,9 s | 0,3 s |
| Largest Contentful Paint | 0,9 s | 0,3 s |
| Total Blocking Time | 0 ms | 0 ms |
| Cumulative Layout Shift | 0 | 0 |
| Speed Index | 1,0 s | 0,4 s |
| Navigation agentique | 2/2 | 2/2 |

Conditions : Lighthouse 13.8.0, HeadlessChromium 158.0.8127.107, rapport final V4 relancé le 16 décembre 2026 à 14:04:52 UTC+1 après redéploiement du commit `2e92e69`, consultation d'une seule page. Il n'y a **aucune donnée de terrain** (« Aucune donnée » affiché par PSI) : ces valeurs sont des mesures de laboratoire, pas des statistiques de visiteurs réels. L'onglet mobile ne signale plus les « animations non composées » corrigées en V4 ; restent trois pistes non bloquantes et sans incidence directe sur le score : requêtes de blocage du rendu (130 ms), mise en cache (88 Kio) et taille de la feuille CSS (2 Kio). Le nombre d'audits réussis est passé de 22 à 23.

### Contrôles de publication

- `https://aymeric698.github.io/cv/` → **HTTP 200**, redirection côté client vers `CV_SLAM.html`.
- Dernier build Pages via API GitHub : `status: built`, `commit: 2e92e69c04570c16e4da6a89c4c3901b8827a047`, `error: null`, mis à jour le 16/12/2026 à 13:04:03 UTC (14:04 local).
- Ressources vérifiées en HTTP 200 : `assets/css/styles.css`, `assets/js/main.js`, `assets/img/favicon.svg`, `assets/img/og-image.jpg`, `assets/fonts/inter-latin.woff2`, `robots.txt`, `sitemap.xml`.

---

## D. Auto-évaluation finale chiffrée

### Grille pédagogique `prompt.md` (C1–C11)

> **Précision de calcul :** la formule littérale du `prompt.md` (`Σ(score×coef)/Σcoef × 20`) donnerait 80/20 pour des scores max à 4. J'utilise donc l'interprétation cohérente avec une note sur 20 : `Σ(score×coef)/(4×Σcoef) × 20`, soit la moyenne pondérée ramenée sur 20. Les scores sont des auto-évaluations argumentées, pas une décision du correcteur.

| N° | Critère | Score /4 | Coef | Pondéré | Justification |
|---|---|---:|---:|---:|---|
| C1 | Contenu du CV | 3 | 10 | 30 | Contenu intégral et clair, mais pas de résultats chiffrés inventés : profil d'étudiant débutant, informations exactes seulement |
| C2 | HTML sémantique | 4 | 10 | 40 | 0 erreur W3C, `h1` unique, 6 `h2`, 13 `h3`, landmarks et ancres explicites |
| C3 | Responsive & mise en page | 4 | 15 | 60 | Ruptures 700/1020 px, grilles, sticky, aucun débordement horizontal |
| C4 | UX & accessibilité | 4 | 15 | 60 | Lighthouse accessibilité 100, contraste corrigé, focus, clavier, reduced-motion, cibles tactiles |
| C5 | SEO minimum | 4 | 10 | 40 | Outiref Hn conforme, 9/10 étoiles, title/description/canonical/OG/robots/sitemap présents |
| C6 | Performance | 3 | 10 | 30 | PSI 100/100/100/100 relancé en V4, 0 animation non composée, JS minimal et polices locales ; trois suggestions secondaires restent en mobile |
| C7 | Validation & corrections | 4 | 10 | 40 | W3C HTML 0, CSS faux positifs documentés, Outiref et PSI réellement exécutés après publication, journal V1→V4 détaillé |
| C8 | Publication Pages | 4 | 5 | 20 | Build `built`, URL publique 200, ressources 200, itérations après publication |
| C9 | Auto-évaluation documentée | 4 | 5 | 20 | Résultats, analyse des causes, corrections et limites explicitées dans ce fichier |
| C10 | Confidentialité | 4 | 5 | 20 | Aucun téléphone, e-mail ou adresse ; contact par le seul profil GitHub autorisé |
| C11 | Qualité du dépôt | 4 | 5 | 20 | Arborescence claire, 5 commits en français poussés sans force, README et ignore cohérents |
| **Total** |  |  | **100** | **380** | **380 / 400 × 20 = 19,0 / 20 (estimation)** |

**Estimation prudente : 18–19 / 20**, largement au-dessus de l'objectif ≥ 15/20. La réserve porte uniquement sur C1 (pas de métriques métier inventées) et C6 (trois pistes d'optimisation PSI secondaires, sans incidence sur le score), et sur le fait que l'auto-évaluation ne remplace pas la notation du professeur.

### Grille du classeur `eval_notes_cv_modele.xlsx` (lecture directe)

Le fichier officiel est un tableau de classe de 20 lignes. La ligne 1 contient les poids suivants, directement extraits du classeur :

| Indicateur (colonne) | Poids |
|---|---:|
| Disponibilité GitHub (G) | 1 |
| Responsive (H) | 5 |
| Validateur W3C (I) | 5 |
| UX (J) | 2 |
| Outiref structure H1–H6 (K) | 5 |
| PageSpeed (L) | 5 |
| **Total (E1)** | **23** |

La colonne F (« respect des délais ») sert de multiplicateur ; la formule de la cellule E3 est :
`=F3*(G3*G$1+H3*H$1+I3*I$1+J3*J$1+K3*K$1+L3*L$1)/E$1*(20)`.

Avec chaque indicateur mesurable marqué comme satisfait (1), la formule donne `F × 20`. Je ne peux pas évaluer `F` (respect des délais) moi-même ; cette lecture est explicitement documentée pour ne pas inventer de coefficients. Les valeurs des autres lignes du classeur sont vides dans le modèle fourni.

### Appréciation par critère

- **Contenu — bon.** Toutes les informations de `CV.md` sont présentes, sans invention ni suppression. La forme est scannable (profil, formation, stages, compétences, langues, centres d'intérêt). Limite assumée : pas de « réalisations chiffrées » ajoutées, car aucune donnée chiffrée n'existe dans la source.
- **HTML — excellent.** Validation Nu à 0 message sur les deux pages, sémantique explicite, ancres stables, listes adaptées.
- **Responsive — excellent.** Trois largeurs contrôlées, aucune rupture du document, décor purement décoratif hors flux.
- **Accessibilité — excellent (100/100).** Le défaut réel de contraste trouvé par Lighthouse a été corrigé et remesuré. Reste à faire : un test avec lecteur d'écran réel (NVDA/VoiceOver), non réalisé ici.
- **SEO — excellent.** Outiref confirme la structure Hn et la qualité du titre ; titre, métadonnées, canonical, robots et sitemap pointent vers l'URL publique définitive. Aucune promesse de classement n'est faite.
- **Performance — très bon.** 100/100/100/100 sur PSI mobile et desktop, FCP/LCP ≤ 0,9 s sur réseau 4G lente émulé, TBT 0 ms, CLS 0. Les polices sont locales, le JavaScript progressif et les animations désormais composables (aucun diagnostic négatif restant de ce côté).
- **Préservation de l'identité — excellente.** Feux de départ, damier, rouge `#E10600`, ambre `#FFB400`, n°42, typographies Titillium Web/Inter, télémétrie et tracé de circuit sont conservés et renforcés par le paddock (laisse-passer, kerbs, fiches monoplace, jauges). Le HTML n'a pas bougé en V4.
- **Dépôt — bon.** Sept commits clairs poussés (`6e479dd`, `259e7e1`, `bdc88b5`, `2661e12`, `c1988be`, `0176040`, `2e92e69`) ; snapshot de référence archivé hors Git ; aucun force-push, aucun secret.

### Limites et contrôles restants

1. **Lecteur d'écran réel** (NVDA/VoiceOver) : non testé. Lighthouse 100, mais cela ne remplace pas une lecture humaine.
2. **Données de terrain PageSpeed** : absentes, car l'URL n'a pas encore de trafic réel ; seules des mesures de laboratoire sont disponibles.
3. **GTmetrix / variété d'appareils** : non exécutés ; iPad, Firefox mobile et mode sombre système restent à vérifier manuellement.
4. **Validateurs** : le CSS Jigsaw signale 12 faux positifs liés à son profile obsolète ; W3C Nu, lui, est à 0 sur le HTML.
5. **Meta keywords absente** : choix assumé, Outiref rappelant qu'elle n'a plus d'impact réel.
6. **Nom de fichier `CV_SLAM.html`** :conservé malgré la remarque Outiref sur le tiret bas, car imposé par le sujet et compatible avec les liens existants.

### Difficultés rencontrées et leçons

1. **Outiref** : l'API automatisée reste protégée par reCAPTCHA v3 ; la mesure n'a pu être obtenue qu'en pilotant l'interface web. Un audit local équivalent avait été écrit pour les versions précédentes.
2. **PageSpeed Insights** : l'API sans clé renvoie HTTP 429 ; l'interface web a permis d'obtenir les scores officiels, après avoir accepté la relance vers l'URL mise à jour (`CV_SLAM.html`) signalée comme redirection côté client.
3. **Encodage UTF-8** : une réécriture PowerShell via `Get-Content`/`Set-Content` avait corrompu les accents en `?` ; le fichier a été réécrit proprement et revalidé. Règle retenue : toujours encodage UTF-8 explicite, sans BOM, et vérification par échappements Unicode plutôt que par la console.
4. **Lighthouse local en `file://`** : SEO affichait 80 et signalait un `robots.txt` introuvable ; ce résultat était un artefact du protocole local. Sur l'URL publique, le même audit donne SEO 100 / 0 échec.
5. **Contraste du pied de page** : défaut réel détecté à 3,9:1, corrigé en 6,6:1 puis remesuré — exemple concret de correction issue d'un validateur et non d'un simple contrôle visuel.

---

## Conclusion

La version finale publiée est une page statique F1 complète, sans dépendance externe, qui conserve l'intégralité du contenu initial tout en satisfaisant les validations demandées : **W3C HTML 0 erreur**, **Outiref structure H1–H6 conforme (9/10 étoiles)**, **PageSpeed Insights 100/100/100/100 sur mobile et desktop, mesuré à nouveau après l'évolution V4**, **GitHub Pages opérationnel sur le commit `2e92e69`**, **AUTO_EVALUATION documentée**. L'évolution « Le paddock de ma carrière » a été réalisée uniquement en CSS, sans modifier une seule ligne du HTML : identité renforcée, animations composables, responsive et accessibilité conservés. L'estimation chiffrée reste de **19/20 (fourchette prudente 18–19)** sur la grille `prompt.md`, et tous les indicateurs mesurables du classeur du professeur sont satisfaits. Objectif ≥ 15/20 atteint, sous réserve de la notation définitive du correcteur et des quelques contrôles humains listés ci-dessus.
