# CV en ligne — Aymeric Bertin-Mourot

CV web statique, responsive, accessible et léger, publié sur **GitHub Pages**.

> 🎨 Thème « Course automobile » : fond noir, rouge F1 (`#E10600`), ambre
> (`#FFB400`), feux de départ qui s'éteignent, damier de piste, numéro 42.
> Évolution « Le paddock de ma carrière » : laissez-passer de stand, timing
> tower, fiches monoplace, pit lane et animations composables (CSS uniquement).

🌐 **URL publique :** <https://aymeric698.github.io/cv/>

---

## 📁 Structure du dépôt

```
.
├── CV_SLAM.html            # Le CV (page principale, fichier de travail)
├── index.html              # Point d'entrée GitHub Pages → redirige vers CV_SLAM.html
├── CV.md                   # Même CV au format Markdown
├── robots.txt              # Directives d'indexation + pointeur vers le sitemap
├── sitemap.xml             # Plan du site
├── .nojekyll               # Désactive le traitement Jekyll (site 100 % statique)
├── .gitignore
├── README.md
├── AUTO_EVALUATION.md      # État V1 → V2, corrections et résultats de validation
└── assets/
    ├── css/styles.css      # Feuille de style unique (mobile-first)
    ├── js/main.js          # Amélioration progressive (survol du sommaire, impression)
    ├── fonts/              # Titillium Web + Inter auto-hébergées (sous-ensemble latin)
    └── img/
        ├── favicon.svg
        ├── apple-touch-icon.png # Icône iOS (180 × 180)
        └── og-image.jpg    # Image de partage (1200 × 630)
```

## 🛠️ Technologies

| Élément | Choix | Pourquoi |
|---|---|---|
| HTML5 sémantique | `header` / `nav` / `main` / `section` / `article` / `aside` / `footer` | Accessibilité et référencement |
| CSS | Fichier unique, variables CSS, approche *mobile-first* | Maintenabilité, rendu cohérent |
| Bootstrap | **Non utilisé** | Le CSS existant suffisait ; évite une dépendance externe inutile |
| JavaScript | 1 fichier, ~40 lignes, sans bibliothèque | Uniquement du confort (sommaire actif, bouton d'impression) |
| Polices | Auto-hébergées (`woff2`, sous-ensemble latin) | Aucune requête vers un service tiers, rendu non bloqué |
| Hébergement | GitHub Pages (branche `main`, dossier `/root`) | Statique, gratuit, HTTPS automatique |

## ✨ Fonctionnalités

- **Feux de départ animés** dans l'en-tête, avec extinction progressive au chargement.
- **Sommaire** : colonne fixe sur ordinateur, barre de navigation horizontale défilante sur mobile.
- **Section active surlignée** dans le sommaire pendant le défilement (`aria-current="location"`).
- **Bouton « Imprimer / PDF »** avec feuille de style d'impression dédiée (fond blanc, texte noir, sauts de page contrôlés).
- **Navigation clavier complète** + lien d'évitement + anneau de focus visible.
- **Identité paddock** : kerb de secteur, témoin de statut, jauges de tableau de bord et fiches techniques au survol.
- **Respect de `prefers-reduced-motion`** (animations désactivées si l'utilisateur le demande).

## 🚀 Publication sur GitHub Pages

### 1. Installer Git (si nécessaire)

```powershell
winget install --id Git.Git -e
```

Redémarrez ensuite le terminal.

### 2. Créer le dépôt

Sur <https://github.com/new> : nom **`cv`**, visibilité **publique**, **sans** README ni `.gitignore` (ils existent déjà).

### 3. Envoyer les fichiers

```powershell
cd "C:\Site Web CV"
git init
git branch -M main
git add .
git commit -m "CV_SLAM : version initiale du CV web"
git remote add origin https://github.com/Aymeric698/cv.git
git push -u origin main
```

### 4. Activer GitHub Pages

`Settings` → `Pages` → `Build and deployment` → **Source : Deploy from a branch** →
branche **`main`**, dossier **`/ (root)`** → `Save`.

### 5. Vérifier

- <https://github.com/Aymeric698/cv/settings/pages> affiche *« Your site is live »*.
- Le site est disponible sous <https://aymeric698.github.io/cv/> en 1 à 3 minutes.
- Pour changer d'adresse : remplacer l'URL `https://aymeric698.github.io/cv/` dans
  `CV_SLAM.html` (balises `canonical`, `og:url`, `og:image`, `twitter:image`),
  dans `robots.txt` et dans `sitemap.xml`.

### Mises à jour ultérieures

```powershell
git add .
git commit -m "Mise à jour du CV"
git push
```

Le site est redéployé automatiquement en 1 à 3 minutes.

## 🔍 Contrôles de qualité

Les validations exécutées (W3C Validator, Lighthouse, audit SEO local) et leurs
résultats détaillés sont consignés dans **[`AUTO_EVALUATION.md`](AUTO_EVALUATION.md)**.

## 📄 Notes

- `_archive/v1/` (ignoré par Git) conserve une copie de la version V1 pour comparaison.
- Aucun outil de construction, aucun backend, aucune base de données : le site est
  constitué de fichiers statiques, directement ouvrables dans un navigateur.
