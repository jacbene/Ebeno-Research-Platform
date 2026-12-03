# Rapport du test E2E Docker

**Date d'exécution :** 3 décembre 2026

**Résultat global :** réussi — 6 tests sur 6

**Périmètre :** démarrage des images Docker et vérification du parcours frontend → Nginx → API backend → PostgreSQL.

## Résumé

La pile de test isolée a été construite et démarrée avec Docker Compose. Chromium a chargé la page de connexion, puis une requête effectuée depuis cette page a atteint l'endpoint de disponibilité de l'API via le reverse proxy Nginx. L'API a répondu avec un état prêt et a confirmé sa connexion à PostgreSQL.

La suite Playwright a terminé en **20,3 secondes**. Les conteneurs et la base de données temporaire ont ensuite été supprimés.

## Environnement

| Composant | Version ou configuration |
|---|---|
| Docker Engine | 29.9.2 |
| Docker Compose | 5.6.1 |
| Base de données | `postgres:15-alpine` (PostgreSQL 15.20 observé au démarrage) |
| Backend | Image du dépôt, Node.js 18 Alpine |
| Frontend | Image du dépôt, Node.js 22 pour le build, Nginx 1.31.10 pour le service |
| Navigateur de test | Chromium headless, image Playwright 1.56.1 |
| Réseau | Réseau Docker privé créé par le projet Compose |
| Données | Base PostgreSQL vierge, sans volume persistant après nettoyage |

La configuration utilisée est [docker-compose.e2e.yml](./docker-compose.e2e.yml). Elle ne démarre pas les services IA ou auxiliaires de la pile complète.

## Tests exécutés

Les tests sont définis dans [application.spec.ts](./e2e/tests/application.spec.ts).

| Test | Vérifications | Résultat |
|---|---|---|
| `serves the login page from the frontend container` | Chargement de `/login` dans Chromium ; présence des champs email et mot de passe, ainsi que du bouton de soumission. | Réussi |
| `proxies API readiness through the frontend to PostgreSQL` | Depuis la page frontend, appel à `/api/health/ready` ; vérification du statut HTTP 200, de `ready: true` et de `checks.db.ok: true`. | Réussi |
| `requires authentication for protected API routes` | Vérifie que `/api/auth/me` et `/api/projects` retournent `401` sans JWT. | Ajouté |
| `serves the public authentication routes through the SPA` | Vérifie le fallback SPA Nginx pour `/login`, `/register` et `/forgot-password`. | Ajouté |
| `registers, logs in and accesses the protected profile` | Vérifie l’inscription, l’échec avec mauvais mot de passe, la connexion, le JWT et `/api/auth/me`. | Ajouté |
| `creates, updates, reads and deletes a project` | Vérifie le cycle CRUD complet d’un projet avec authentification JWT, puis confirme sa suppression. | Ajouté |

**Bilan Playwright :** `6 passed (20.3s)`.

Le backend a également démarré sur la base vierge et appliqué ses migrations avant de devenir sain. Les contrôles de santé Docker ont confirmé le démarrage de PostgreSQL, du backend et du frontend avant l'exécution des tests.

## Corrections nécessaires au test

Les vérifications ont révélé plusieurs problèmes bloquant un build ou un démarrage Docker :

- La syntaxe et l'indentation du Compose principal ont été réparées.
- Le build frontend produit le dossier `build` (et non `dist`) ; le Dockerfile a été aligné sur cette sortie.
- Vite 7 requiert Node.js 20.19+ ou 22.12+ ; l'étape de build frontend utilise désormais Node.js 22.
- La page de documentation importe deux fichiers Markdown situés à la racine du dépôt. Le contexte de build frontend inclut ces fichiers sans inclure le reste du dépôt.
- Le frontend accepte `VITE_API_URL` et Nginx transmet `/api/` et `/socket.io/` au backend du réseau Docker.
- `better-sqlite3` nécessite une chaîne de compilation lors de l'installation ; les outils requis sont installés puis retirés de l'image backend après le build.
- La connexion PostgreSQL n'active TLS que si `DATABASE_SSL=true` ou si l'URL spécifie un mode TLS (`sslmode=require`, `verify-ca` ou `verify-full`). Cela permet le PostgreSQL local sans TLS et conserve l'option TLS pour les bases distantes.
- Un nom de fichier non UTF-8 dans `backend/prisma/` empêchait Docker de transférer le contexte. Le répertoire Prisma, inutilisé par le build Knex du backend, ainsi que `uploads/`, sont exclus de ce contexte.
- Le build frontend utilise `npm ci --legacy-peer-deps` pour respecter le lockfile existant, qui contient des dépendances héritées incompatibles avec la résolution stricte des dépendances de pairs par npm.

## Observations non bloquantes

- Sur une base neuve, le backend tente d'abord de vérifier la table `knex_migrations`, qui n'existe pas encore. Cette vérification est signalée comme avertissement ; la création du schéma et les migrations s'exécutent ensuite avec succès.
- Les clés d'email, de transcription, de notifications push et de monitoring ne sont pas configurées dans cette pile isolée. Les fonctions correspondantes ne font pas partie de ce test ; leurs avertissements ne l'ont pas empêché de réussir.

## Périmètre non couvert

Ce résultat valide un smoke E2E de l'interface et de la liaison API/base de données. Il ne valide pas :

- la vérification d’adresse email via un lien reçu ;
- les parcours de fichiers, transcription, IA ou collaboration ;
- MinIO, Ollama, Whisper, Mailpit, GlitchTip ou les services de paiement ;
- le démarrage complet de la pile de production définie par `docker-compose.yml`.

Le Compose principal a été vérifié avec `docker compose config`, mais la pile complète n'a pas été démarrée.

## Reproduction

À la racine du dépôt :

```bash
docker compose -f docker-compose.e2e.yml up --build --abort-on-container-exit --exit-code-from e2e
docker compose -f docker-compose.e2e.yml down --volumes --remove-orphans
```

La première commande retourne le code de sortie de Playwright. La seconde arrête et supprime la pile ainsi que ses volumes de test.
