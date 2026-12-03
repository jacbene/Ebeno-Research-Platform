# 🎓 Guide de Déploiement Ebeno Research Platform
## Pour les Universités et Institutions de Recherche

> **Document destiné aux** : Directions des Systèmes d'Information (DSI), Vice-Présidences Recherche, Responsables de laboratoires SHS.
>
> **Objectif** : Permettre à votre institution de déployer la plateforme de recherche Ebeno **sur ses propres serveurs**, garantissant la **souveraineté totale** sur les données de recherche, avec un coût maîtrisé et une conformité RGPD stricte.

---

## 1. Résumé Exécutif

Ebeno est une plateforme collaborative d'analyse qualitative et de gestion de projets pour les **Sciences Humaines et Sociales (SHS)**.

En choisissant le déploiement **Self-Hosted (sur vos serveurs)**, votre institution bénéficie de :

- 🔒 **Souveraineté totale des données** : aucune donnée de recherche (textes, audios, transcriptions) ne quitte votre infrastructure. Idéal pour les projets sensibles (santé, sciences politiques, données personnelles).
- 📜 **Conformité RGPD native** : plus de transferts hors UE vers des clouds américains (OpenAI, Deepgram, Cloudinary, Sentry).
- 💰 **Coût prévisible** : licence institutionnelle annuelle à partir de 1 500 € / an, sur devis, en plus de l'infrastructure et de son exploitation. Les modèles IA locaux évitent une facturation cloud par requête, mais nécessitent des ressources serveur et de l'électricité.
- 🧠 **IA 100% Locale** : transcriptions audio (Whisper), analyse de texte (Ollama), sans appel à des API externes.

---

## 2. Architecture & Composants (100% Souverain)

L'infrastructure auto-hébergée repose sur **14 services déclarés dans Docker Compose** :

| Composant | Technologie | Rôle |
|---|---|---|
| **Frontend** | React / Nginx | Interface utilisateur web |
| **Backend** | Node.js / Express | API REST & WebSockets (temps réel) |
| **Base de données** | PostgreSQL 15 | Données applicatives (comptes, projets, textes) |
| **Stockage** | MinIO (S3-compatible) | Stockage des fichiers (PDF, audios, avatars) |
| **IA Texte** | Ollama (llama3.1) | Résumés, analyse thématique, traduction |
| **IA Audio** | Whisper Local | Transcription des entretiens et réunions |
| **Emails** | Mailpit / Mailu / Postfix | Envoi des notifications (vérification, alertes) |
| **Monitoring** | GlitchTip + Redis | Suivi des erreurs et performances |
| **Emails locaux** | Mailpit | SMTP local pour les environnements de test |
| **Initialisation** | Ollama-init, Whisper-init, MinIO-init | Jobs one-shot de préparation |

> 💡 **Note importante** : L'ensemble de ces services est piloté par un seul fichier `docker-compose.yml`. L'installation technique détaillée est disponible dans le fichier `INSTALL_SELF_HOSTED.md`.

---

## 3. Prérequis

### 3.1. Prérequis matériels

| Configuration | Utilisateurs simultanés | RAM | CPU | Disque (SSD) |
| :--- | :--- | :--- | :--- | :--- |
| **Minimale** (pilote) | 1-5 | 8 Go | 4 cœurs | 50 Go |
| **Recommandée** (département) | 5-20 | 16 Go | 8 cœurs | 100 Go |
| **Production** (faculté) | 20-50 | 32 Go | 16 cœurs | 250 Go |

> ⚠️ L'IA locale (Ollama) est gourmande en CPU/RAM. L'ajout d'un GPU NVIDIA (ex: RTX 3090) est optionnel mais accélère considérablement les temps de réponse de l'IA.

### 3.2. Prérequis réseau et système
- **Système d'exploitation** : Ubuntu Server 22.04 LTS ou 24.04 LTS (recommandé).
- **Docker Engine** (v24+) et **Docker Compose** (v2.20+).
- **Nom de domaine** : un sous-domaine dédié (ex: `recherche.mon-universite.fr`).
- **Certificat SSL** : Let's Encrypt (gratuit) via un reverse proxy (Nginx/Traefik).
- **Reverse Proxy** : recommandé pour gérer le HTTPS et les ports (80/443).

### 3.3. Prérequis humains (Rôles)
- **Administrateur Système (DSI)** : installation Docker, configuration réseau, sauvegardes.
- **Référent Recherche** : création des comptes, gestion des projets, formation des chercheurs.
- **Support Niveau 1** : assistance aux utilisateurs (mot de passe oublié, upload).

---

## 4. Estimation des Coûts (TCO)

Le déploiement self-hosted comporte une redevance logicielle annuelle ainsi que les coûts d'infrastructure et d'exploitation. Les montants ci-dessous sont des estimations budgétaires, pas des offres commerciales. La page Tarifs affiche une licence self-hosted forfaitaire **à partir de 1 500 € / an** et invite à demander un devis ; le prix applicable doit donc être confirmé par une offre écrite.

### 4.1. Coût d'acquisition (Matériel)
- **Licence logicielle institutionnelle** : à partir de **1 500 € / an**, sur devis. À ce tarif minimal affiché, prévoir au moins 4 500 € sur trois ans, sous réserve de renouvellement au même prix.
- **Serveur physique** (16 cœurs, 32 Go RAM, 2 To SSD) : estimation indicative de 2 500 € à 4 000 € à confirmer par devis fournisseur.
- **Hébergement VPS** (ressources équivalentes) : estimation indicative de 50 € à 100 € / mois, soit 1 800 € à 3 600 € sur trois ans.
- *(Optionnel)* **GPU NVIDIA** pour l'IA : estimation indicative de 1 500 € à 2 500 €, hors consommation électrique et maintenance.

### 4.2. Maintenance et services

Le dépôt et la page Tarifs ne précisent pas si la licence comprend l'installation, la maintenance corrective, les mises à jour, l'assistance, la formation ou un engagement de disponibilité (SLA). Ils ne publient pas non plus de tarif de renouvellement, de durée minimale, de limites d'utilisateurs/instances, ni de conditions de résiliation ou de remboursement propres à l'offre self-hosted. **Ne pas présumer que ces services sont inclus** : faire préciser leur périmètre et leur prix dans le devis et le contrat de licence.

L'établissement doit également budgéter son administration système, les mises à jour OS/Docker, le suivi des journaux, les tests de restauration et le stockage de sauvegarde. Ces charges internes dépendent de l'organisation ; aucune estimation en jours-homme n'est confirmée par le fournisseur. Un certificat Let's Encrypt peut être gratuit, mais son renouvellement et l'exploitation du reverse proxy nécessitent du temps d'administration.

### 4.3. Comparaison avec le SaaS (Modèle économique)
| Poste de coût | SaaS (Cloud) | Self-Hosted (Interne) |
| :--- | :--- | :--- |
| Licence | Selon l'offre SaaS choisie | À partir de 1 500 € / an, sur devis |
| Infrastructure | Généralement comprise dans l'abonnement | À la charge de l'établissement (serveur ou VPS) |
| IA | Selon les quotas et options du forfait | Pas de facturation par requête pour les modèles locaux ; coût d'infrastructure/électricité à prévoir |
| Maintenance et support | Selon l'offre SaaS | Périmètre et prix à confirmer dans le devis/contrat |
| **TCO sur 3 ans** | Dépend de l'offre, des sièges et de l'usage | Licence + infrastructure + exploitation + sauvegardes ; le coût final n'est pas déterminable sans devis |

L'ancienne comparaison chiffrée « 36 000 € contre 3 000 € » est retirée : elle ne tenait pas compte de la licence annuelle self-hosted affichée et ne constitue pas un devis comparatif vérifiable.

---

## 5. Plan de Déploiement (3 à 4 semaines)

### Phase 0 — Préparation (Semaine 0)
- [ ] Valider le choix du serveur (physique ou VPS).
- [ ] Réserver le nom de domaine et les accès DNS.
- [ ] Désigner les administrateurs système et les référents recherche.
- [ ] Lire `INSTALL_SELF_HOSTED.md` (guide technique).

### Phase 1 — Installation de l'infrastructure (Semaine 1)
- [ ] Installer Ubuntu Server 24.04 LTS.
- [ ] Installer Docker et Docker Compose.
- [ ] Cloner le dépôt Ebeno.
- [ ] Configurer le fichier `backend/.env` (secrets, SMTP, MinIO).
- [ ] Lancer `docker compose up -d` (attendre la fin des services one-shot).
- [ ] Vérifier le bon fonctionnement via `docker compose ps` et les tests de santé (`/api/health`).

### Phase 2 — Configuration réseau et TLS (Semaine 2)
- [ ] Mettre en place le reverse proxy (Nginx/Traefik).
- [ ] Configurer les enregistrements DNS (A, CNAME) vers l'IP du serveur.
- [ ] Générer et installer les certificats Let's Encrypt.
- [ ] Configurer les en-têtes de sécurité (HSTS, CSP).
- [ ] Tester l'accès via `https://recherche.mon-universite.fr`.

### Phase 3 — Migration & Tests (Semaine 3)
- [ ] Si vous migrez depuis le SaaS : exporter/importer la base de données PostgreSQL.
- [ ] Si vous utilisez MinIO : transférer les fichiers depuis l'ancien stockage.
- [ ] Lancer le **Smoke Test** complet (création projet, upload, transcription, analyse IA).
- [ ] Valider les sauvegardes automatiques (voir section 6).

### Phase 4 — Formation & Go-Live (Semaine 4)
- [ ] Former les référents recherche (2 heures).
- [ ] Former les chercheurs (1 heure : login, upload, CAQDAS).
- [ ] Distribuer la documentation utilisateur.
- [ ] Activer le support (ticket, email).
- [ ] **Go-Live officiel** 🎉

---

## 6. Stratégie de Sauvegarde (CRUCIAL)

La perte des données de recherche serait catastrophique. **3 sauvegardes sont obligatoires** :

1. **Base de données (PostgreSQL)**
   ```bash
   docker compose exec db pg_dump -U ebeno -Fc ebeno_db > backup-db-$(date +%F).dump
   Fréquence : quotidienne (cron).

2. Stockage Fichiers (MinIO)
   ```bash
   mc mirror --overwrite ebeno/ebeno-files /backup/minio/ebeno-files
   ```
   Fréquence : quotidienne (cron).
3. Configuration serveur
   · Sauvegarder le fichier backend/.env et le dossier /etc/nginx (ou équivalent).

⚠️ Test de restauration : une sauvegarde non testée n'existe pas. Restaurez sur un environnement de test tous les 3 mois.

---

7. Checklist Finale (Go / No-Go)

Avant d'ouvrir la plateforme aux chercheurs, validez ces points :

☐ Le nom de domaine répond en HTTPS (cadenas vert).
☐ Un utilisateur peut s'inscrire, se connecter et recevoir l'email de vérification.
☐ L'upload d'un fichier PDF ou audio fonctionne (stocké dans MinIO).
☐ La transcription audio utilise bien Whisper Local (pas de fuite vers Deepgram).
☐ L'IA de chat utilise bien Ollama (pas de fuite vers OpenAI/DeepSeek).
☐ L'envoi d'emails passe bien par le SMTP local (pas de fuite vers Brevo).
☐ Les erreurs remontent bien dans GlitchTip (pas de fuite vers Sentry).
☐ Les sauvegardes PostgreSQL et MinIO ont été testées avec succès.
☐ Le support technique est joignable.

---

8. Conclusion

En déployant Ebeno en self-hosted, votre université ne fait pas qu'économiser sur les coûts d'abonnement : elle reprend le contrôle total de ses données de recherche, un enjeu stratégique et éthique majeur pour les Sciences Humaines et Sociales.

Pour toute question technique, se référer à INSTALL_SELF_HOSTED.md.
Pour toute question commerciale ou de partenariat : contact@ebenoresearch.com.
