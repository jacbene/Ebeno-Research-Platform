# Politique de Gouvernance des Données — Ebeno Research Platform

**Version :** 2.6.0  
**Dernière mise à jour :** 6 décembre 2026  
**Public :** DSI, Responsables de laboratoires, DPO, chercheurs  
**Statut :** document technique et opérationnel. Ne constitue pas un avis juridique.

---

## 1. Architecture des données

Ebeno Research Platform peut être déployé en **deux modes** avec des garanties de confidentialité distinctes.

### 1.1 Mode Self-Hosted (souverain, recommandé pour données sensibles)

Toutes les données de recherche restent **sur votre infrastructure**. Aucun appel réseau sortant n'est effectué vers des services tiers si les fournisseurs cloud (fallback) sont désactivés.

| Composant | Emplacement | Fournisseur |
|---|---|---|
| Base de données | Votre serveur | PostgreSQL 15 (local) |
| Stockage fichiers | Votre serveur | MinIO (local, S3-compatible) |
| IA Texte | Votre serveur | Ollama (local) |
| IA Audio | Votre serveur | Whisper Local (local) |
| Emails | Votre serveur | Mailpit / Mailu (local) |
| Monitoring | Votre serveur | GlitchTip (local) |

**Aucune donnée de recherche ne quitte votre réseau** si les fallbacks cloud sont désactivés (variables `DEEPSEEK_API_KEY`, `OPENAI_API_KEY`, `DEEPGRAM_API_KEY`, `BREVO_API_KEY` non définies).

### 1.2 Mode SaaS (Cloud)

| Composant | Emplacement | Fournisseur |
|---|---|---|
| Base de données | AWS eu-central-1 (Frankfurt) | Neon PostgreSQL |
| Stockage fichiers | AWS US | Cloudinary |
| IA Texte | USA / Chine | OpenAI / DeepSeek |
| IA Audio | USA | Deepgram / OpenAI |
| Emails | France | Brevo |
| Monitoring | USA | Sentry |

**Mode SaaS** : les données de recherche peuvent transiter par des sous-traitants hors UE. Pour les données sensibles (santé, données personnelles), utiliser le mode Self-Hosted.

---

## 2. Localisation et résidence des données

### 2.1 Mode Self-Hosted
- **Localisation** : sur le serveur physique ou VPS de l'institution
- **Résidence** : choisie par l'institution (aucune contrainte Ebeno)
- **Transferts hors UE** : aucun (si fallbacks cloud désactivés)

### 2.2 Mode SaaS
- **Localisation principale** : AWS eu-central-1 (Frankfurt, UE)
- **Sous-traitants** : Cloudinary (US), OpenAI (US), DeepSeek (CN), Deepgram (US), Brevo (FR), Sentry (US)
- **Transferts hors UE** : encadrés par les Clauses Contractuelles Types (CCT) de la Commission Européenne

---

## 3. Sauvegardes

### 3.1 Mode Self-Hosted — À votre charge

**Base de données PostgreSQL** (recommandé : quotidien)

```bash
docker compose exec db pg_dump -U ebeno -Fc ebeno > /backup/postgres/ebeno-$(date +%F).dump
```
**Stockage MinIO** (recommandé : quotidien + snapshot hebdomadaire) :

    mc mirror --overwrite --preserve ebeno/ebeno-files /backup/minio/ebeno-files

**Cron recommandé** : voir INSTALL_SELF_HOSTED.md section 13.5 (script complet).

**Test de restauration** : obligatoire tous les 3 mois (une sauvegarde non testée n'existe pas).

### 3.2 Mode SaaS — Géré par Ebeno

- **Neon PostgreSQL** : snapshots automatiques toutes les 24h, rétention 7 jours (plan Launch)
- **Cloudinary** : réplication multi-région automatique
- **Restauration** : support technique sous 24h ouvrées

---
## 4. Rétention

| Type de donnée | Durée de rétention | Mécanisme |
|---|---|---|
| Projets actifs | Illimitée | — |
| Corbeille (soft delete) | 90 jours | Cron cleanup (03:00) |
| Audit log | 365 jours | Cron audit-purge (03:15) |
| Comptes supprimés (RGPD) | 30 jours de grâce puis purge | Cron account-deletion (03:30) |
| Sessions expirées | 7 jours | Purge automatique |
| Fichiers MinIO supprimés | Immédiat (hard delete) | DeleteObjectCommand |
| Transcriptions échouées | Conservées avec errorMessage | Remboursement quota IA |

### 4.1 Suppression manuelle par l'utilisateur

Depuis **Paramètres → Mes données → Supprimer mon compte** (RGPD art. 17) :

1. L'utilisateur saisit son mot de passe + la phrase DELETE MY ACCOUNT
2. La suppression est programmée à **J+30** (délai de grâce)
3. Un email de confirmation est envoyé avec un lien d'annulation
4. À J+30, un cron purge définitivement : compte, projets, fichiers, transcriptions, mémos
5. **Anonymisation** : les entrées audit_log sont conservées mais anonymisées (obligation légale de traçabilité)

---
## 5. Export RGPD (droit à la portabilité)

### 5.1 Export utilisateur

Depuis **Paramètres → Mes données → Exporter mes données** :

- Format : JSON structuré (comptes, projets, mémos, codes, transcriptions)
- Délai : immédiat (ou par email si > 100 MB)
- Contenu : toutes les données personnelles + données de recherche créées

### 5.2 Export projet

Depuis **Projet → Paramètres → Exporter le projet** :

- Format : JSON + fichiers originaux
- Contenu : fichiers, transcriptions, codes, mémos, activité
- Format interopérable : CSV des codes + extraits (compatible NVivo/MAXQDA)
- Format BibTeX : références bibliographiques

---

## 6. Chiffrement

### 6.1 Données en transit
- **HTTPS/TLS 1.3** obligatoire (Let's Encrypt gratuit)
- HSTS activé (Strict-Transport-Security)
- CSP stricte (Helmet)

### 6.2 Données au repos
- Champs sensibles (email, bio, institution) chiffrés en AES-256-GCM
- Mots de passe : hash bcrypt (coût 10)
- 2FA TOTP : secret chiffré AES-256
- MinIO : chiffrement S3 côté serveur (SSE-S3) à activer en production

### 6.3 Bonnes pratiques
- JWT_SECRET : 32+ caractères (openssl rand -hex 32)
- Rotation annuelle recommandée
- Secrets jamais commités (.env gitignore)

---
## 7. Accès et contrôle

### 7.1 Rôles

| Rôle | Permissions |
|---|---|
| **OWNER** | Contrôle total, peut supprimer le projet, transférer la propriété |
| **ADMIN** | Inviter/retirer des membres, modifier les paramètres, contribuer |
| **MEMBER** | Contribuer (upload, coder, mémo, chat) — pas de gestion d'équipe |

### 7.2 Traçabilité

Toute action importante est enregistrée dans audit_log :

- Login, logout, échec de login
- Création/modification/suppression de projet
- Upload/suppression de fichier
- Changement de rôle
- Suppression de compte
- Modifications de codes, mémos

Champs enregistrés : userId, action, targetType, targetId, ipAddress, userAgent, timestamp.

---
## 8. Sous-traitants (Mode SaaS uniquement)

| Fournisseur | Rôle | Localisation | Base légale |
|---|---|---|---|
| **Neon** | PostgreSQL | AWS eu-central-1 (Frankfurt) | CCT |
| **Cloudinary** | Stockage fichiers | AWS US | CCT |
| **OpenAI** | IA Texte (fallback) | USA | CCT |
| **DeepSeek** | IA Texte (fallback) | Chine | CCT + analyse d'impact |
| **Deepgram** | IA Audio (fallback) | USA | CCT |
| **Brevo** | Emails | France | Conforme RGPD natif |
| **Sentry** | Monitoring | USA | CCT |

**Pour le mode Self-Hosted** : aucun sous-traitant externe si les fallbacks cloud sont désactivés.

---

## 9. Conformité RGPD

| Droit (RGPD) | Implémentation Ebeno |
|---|---|
| **Art. 15 — Droit d'accès** | Export JSON depuis Paramètres |
| **Art. 16 — Rectification** | Modification du profil depuis Paramètres |
| **Art. 17 — Effacement** | Suppression de compte avec délai 30j |
| **Art. 18 — Limitation** | Désactivation de notifications email |
| **Art. 20 — Portabilité** | Export JSON structuré |
| **Art. 32 — Sécurité** | Chiffrement AES, JWT, 2FA, HSTS, CSP |
| **Art. 33 — Violation** | Notification sous 72h (procédure Sentry) |

**DPO** : contact@ebenoresearch.com

---
## 10. Bonnes pratiques institutions

### 10.1 Avant le déploiement
- [ ] Choisir le mode (Self-Hosted vs SaaS) selon la sensibilité des données
- [ ] Configurer HTTPS (Let's Encrypt)
- [ ] Activer les sauvegardes cron (PostgreSQL + MinIO)
- [ ] Tester la restauration sur un environnement de test
- [ ] Documenter les procédures internes

### 10.2 En production
- [ ] Vérifier les logs audit_log mensuellement
- [ ] Mettre à jour les dépendances trimestriellement (npm audit)
- [ ] Tester la restauration tous les 3 mois
- [ ] Renouveler les certificats SSL (automatique Let's Encrypt)
- [ ] Former les utilisateurs aux bonnes pratiques (mots de passe, 2FA)

### 10.3 En cas d'incident
- [ ] Isoler le serveur compromis
- [ ] Consulter audit_log pour identifier l'étendue
- [ ] Notifier les utilisateurs concernés sous 72h
- [ ] Restaurer depuis la dernière sauvegarde saine
- [ ] Documenter l'incident et les mesures correctives

---

## 11. Contact

- **DPO** : contact@ebenoresearch.com
- **Support technique** : contact@ebenoresearch.com
- **Documentation technique** : INSTALL_SELF_HOSTED.md
- **Rapport d'audit sécurité** : SECURITY-REVIEW.md

---

**Fin du document.** Pour toute question : contact@ebenoresearch.com
