# Ebeno Research Platform — Édition Self-Hosted

> 🔒 **Souveraineté totale sur vos données de recherche**

Ebeno Research est une plateforme CAQDAS (Computer-Assisted Qualitative Data Analysis) conçue pour les universités et centres de recherche. Cette édition **Self-Hosted** vous permet de déployer l'intégralité de la plateforme **sur vos propres serveurs**, sans dépendance à un service cloud tiers.

**Version documentée : 2.6.0**
**Dernière mise à jour : 6 décembre 2026**

## ✨ Points clés

- 🦙 **IA locale** via Ollama : analyse thématique, résumés, traductions, chat — tout est traité sur votre serveur
- 🔐 **Aucune donnée de recherche envoyée à des tiers** (sauf fallback cloud explicitement activé)
- 🐳 **Déploiement Docker avec Compose**
- 💰 **Pas de facturation IA cloud par requête** avec les modèles locaux ; licence institutionnelle annuelle à partir de 1 500 € / an, sur devis
- 🌍 **Interface multilingue** : FR, EN, ES, PT, AR
- 📊 **CAQDAS complet** : codage, analyse thématique, co-occurrence, mémos, nuages de mots
- 🤝 **Collaboration temps réel** (Socket.IO)
- 📱 **PWA installable** (mobile + desktop)

## 🚀 Installation rapide

```bash
git clone https://github.com/jacbene/Ebeno-Research-Platform.git
cd Ebeno-Research-Platform
cp backend/.env.example backend/.env
# Configurer les secrets, PostgreSQL, MinIO, SMTP et les fournisseurs IA
docker compose up -d
```

L'utilisation institutionnelle nécessite une autorisation/licence écrite : le dépôt est propriétaire et sa licence interdit la redistribution ou l'utilisation sans accord écrit préalable. Demandez un devis pour confirmer le prix et les conditions applicables avant le déploiement.

## Accès par défaut

| Service | URL |
|---|---|
| Application | http://localhost |
| API | http://localhost:5001/api |
| Vérification API | http://localhost:5001/api/health/ready |
| Console MinIO | http://localhost:9001 |
| Mailpit | http://localhost:8025 |
| GlitchTip | http://localhost:8000 |

## Services Docker

La pile complète contient PostgreSQL, Ollama, Whisper, MinIO, Mailpit, GlitchTip, Redis, le backend et le frontend. Deux services `*-init` exécutent les initialisations one-shot :

- `ollama-init`
- `minio-init`
- `whisper-init`

Les services one-shot doivent terminer avec le statut `exited (0)`.

## Documentation

- [Guide technique](./INSTALL_SELF_HOSTED.md)
- [Guide universitaire](./GUIDE_DEPLOIEMENT_UNIVERSITE.md)
- [Rapport E2E Docker](./RAPPORT_TEST_E2E_DOCKER.md)

Avant une mise en production, remplacer tous les secrets d’exemple, configurer HTTPS, les sauvegardes PostgreSQL/MinIO et vérifier les healthchecks.
