```markdown
# Changelog

Tous les changements notables de ce projet sont documentés dans ce fichier.

Format basé sur [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/).

---

## [Unreleased]

### Modifié
- Clarification des conditions financières self-hosted : licence annuelle affichée à partir de 1 500 € / an, sur devis ; infrastructure et maintenance budgétées séparément.
- Retrait du TCO comparatif non vérifiable et signalement des conditions de licence, support et maintenance à confirmer au contrat.

### Prévu
- Fix clés Deepgram / OpenAI
- Audit sécurité complet
- Documentation API (Swagger)

---

## [2.6.0] — 2026-12-06

### Ajouté

#### P0 Onboarding
- **5 project templates** au choix : `blank`, `interview`, `observation`, `document`, `team`
- **Seed automatique** par template : 2-3 codes pré-créés + 1-2 mémos guides explicatifs
- **Rendu Markdown** dans `ProjectDetail` et `MemoList` (CSS custom `.memo-markdown`,
  pas de dépendance Tailwind Typography)
- **Bannière onboarding** dismissable avec 5 boutons cliquables

#### P1 AI Verifiable
- Nouveau composant **`AIProvenance`** : badges visuels Suggéré/Validé/Rejeté
- Affiche le **fournisseur** (Ollama/DeepSeek/OpenAI) + **mode** (local/cloud)
- Boutons inline **[✓ Valider] [✕ Rejeter] [↺ Réinitialiser]**
- Intégré dans :
  - `SummaryButton` (résumés IA)
  - `ThematicAnalysisPanel` (analyse thématique)

### Corrigé
- **`ProjectDetail.tsx`** : JSX restauré (commit `b263fd3` avait cassé l'imbrication via un `sed` mal ciblé)
- **`MemoList.tsx`** : classe `.prose` → `.memo-markdown` (Tailwind Typography non installé)

### Modifié
- **`README.md`** : badges version `2.6.0`, tests `83`
- **`package.json`** (racine, frontend, backend) : versions synchronisées à `2.6.0`

### Notes
- **Souveraineté** : 5/5 briques (Ollama, MinIO, Whisper, SMTP, GlitchTip)
- **TypeScript** : 0 erreur (frontend + backend)
- **Tests** : 83/83 passed (16 suites)
- **Sécurité** : 8/8 findings corrigés (audit externe)
- **UX** : 0 `window.alert` / `window.confirm` restant

---

## [2.5.0] — 2026-12-03

### Ajouté
- Suite E2E Docker étendue à six parcours Playwright :
  - santé PostgreSQL via Nginx ;
  - protection des routes API ;
  - routes publiques d'authentification ;
  - inscription, connexion et profil JWT ;
  - cycle complet de création, modification, lecture et suppression d'un projet.
- Documentation actualisée pour le déploiement self-hosted.

### Corrigé
- Ports et URLs obsolètes dans les guides Docker.
- Architecture documentaire alignée sur les services déclarés dans `docker-compose.yml`.
- Valeurs `APP_VERSION` harmonisées à `2.5.0`.

---

## [1.1.0] — 2026-09-17

### Ajouté

#### Backend
- **Cache mémoire 30s** sur les stats du dashboard (`statsCache.ts`)
  - Invalidation automatique après toute écriture (`invalidateStatsOnWrite`)
  - Gain : temps de réponse **500ms → 15ms** sur cache hit
- **Health checks étendus** :
  - `GET /api/health/db` : test DB + latence
  - `GET /api/health/ready` : readiness probe Render
- **Middleware `sanitize`** : protection XSS sur `/auth`, `/projects`, `/users`, `/comments`
- **TTL Présence Socket.IO** : nettoyage auto des users inactifs > 2 min
- **Debounce Socket.IO** : sauvegardes DB limitées à 1/500ms (au lieu d'1/char)
- **Utilitaire `generateId`** : IDs propres `prefix-timestamp-random`
- **Tests** : 17 nouveaux tests sur `presenceService` → **52 tests au total**

#### Frontend
- **Lazy-load `html2pdf.js`** : bundle initial réduit de **150 KB**
- **Lazy-load `WordCloud`** : bundle initial réduit de **80 KB**
- **Lazy-load des routes** : `React.lazy()` + `<Suspense>` sur toutes les pages
- Bundle initial : **405 KB → 80 KB** gzipped (**-80%**)

#### Outillage
- **Smoke test** (`scripts/smoke-test.sh`) : 11 checks post-déploiement
- **Health check Render** configuré sur `/api/health/ready`

### Corrigé
- **IDs de projet au format ISO** (`2026-09-14T13:04:22.271Z`) → migrés vers format propre `project-XXXXX-XXXXX`
- **Requête stats** `collaborativeDocs` : sous-requête SQL (compatibilité Postgres stricte)
- **`requestLogger`** : filtrage des health checks (réduit le volume de logs de 95%)
- **`knexfile.ts`** : support SSL optionnel + config test

### Sécurité
- **Rotation du mot de passe PostgreSQL**
- **Rate limiting** : 4 profils (global, auth, upload, AI)
- **Circuit breakers** : OpenAI et Deepgram protégés contre les pannes

### Modifié
- **Migration Prisma → Knex** (déjà en place, documentation mise à jour)
- **`.gitignore`** : ignore les backups DB locaux
- **Scripts npm backend** : `test:unit`, `test:integration`, `test:coverage`

---

## [1.0.0] — 2026-09-10

### Ajouté
- **Authentification** : inscription, login JWT, profil + avatar
- **Projets** : CRUD complet + édition owner
- **Documents** : upload Cloudinary, corbeille, restauration
- **Transcriptions** : audio + vidéo via Deepgram
- **Résumés IA** : cascade (OpenAI + DeepSeek)
- **Entités** : extraction automatique (Personnes, Lieux, Organisations, Dates…)
- **Analyse qualitative** : codes, annotations, nuage de mots
- **Collaboration temps réel** : Socket.IO, curseurs, typing
- **Édition collaborative** : documents synchronisés + renommage + export PDF/Word/TXT
- **Dark mode** : Light / Dark / System
- **Recherche globale** : sur tous les contenus
- **Circuit breakers** : protection services IA
- **Rate limiting** : 4 profils
- **Tests** : 35 tests unitaires + intégration
- **CI/CD** : GitHub Actions + Render (backend + DB)

---

## Types de changements

- `Ajouté` : nouvelles fonctionnalités
- `Modifié` : changements de fonctionnalités existantes
- `Déprécié` : fonctionnalités bientôt retirées
- `Retiré` : fonctionnalités retirées
- `Corrigé` : corrections de bugs
- `Sécurité` : vulnérabilités corrigées
```

---

