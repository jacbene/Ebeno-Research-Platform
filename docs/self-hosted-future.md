# Ebeno Research Platform — Position et feuille de route "Self-Hosted"

**Dernière mise à jour : 3 décembre 2026**

## Contexte & Enjeu
De nombreux chercheurs (santé, droit, sciences politiques) font face à des exigences strictes de confidentialité (RGPD, comités d'éthique, données sensibles). Les solutions SaaS classiques (Cloud US) sont souvent bloquées par les institutions. 

L'objectif de ce chantier est de proposer une version **entièrement autonome** d'Ebeno, déployable sur les serveurs de l'institution, garantissant que **les données ne quittent jamais le réseau local**.

## Les 3 Niveaux d'Autonomie

### Niveau 1 — Self-Hosted pour les Institutions (Docker) — disponible
**Cible :** Clients plan "Institution".
**Principe :** L'université déploie Ebeno sur son propre serveur via Docker Compose.
**Stack actuellement disponible :**
- Base de données : PostgreSQL local.
- IA : Ollama (modèles Llama 3.1 / Mistral) + Whisper.cpp pour l'audio.
- Les fournisseurs cloud restent optionnels pour les fonctions dont aucun équivalent local n'est configuré.
**Argument commercial :** "Vos données ne quittent jamais votre université." La page Tarifs affiche une licence institutionnelle annuelle à partir de 1 500 € / an, sur devis. La licence écrite et le contrat doivent préciser les droits d'utilisation et les prestations incluses.

### Niveau 2 — Mode Hybride "Confidentialité" (Desktop App)
**Cible :** Clients plan "Pro" sensibles.
**Principe :** Application desktop (Tauri/Electron) embarquant un modèle quantifié via Ollama. L'utilisateur bascule entre "IA Cloud" (rapide) et "IA Locale" (100% privé).

### Niveau 3 — 100% Local sur Mobile (Prototypage)
**Cible :** Chercheurs sur le terrain sans connexion.
**Principe :** Modèles ultra-légers (ex: Phi-3 quantifié) tournant directement sur le smartphone. À réserver pour des tâches basiques.

## Implémentation technique actuelle
- `chatService.ts` utilise une cascade de fournisseurs qui passe notamment par Ollama lorsque `OLLAMA_URL` est configuré.
- `summaryService.ts` et `translationService.ts` sont déjà abstraits via des fonctions de fallback.

## Roadmap
- [x] Version SaaS Cloud avec DeepSeek/OpenAI.
- [x] Offre Docker Compose pour les Institutions avec Ollama, Whisper, MinIO, Mailpit et GlitchTip.
- [ ] Application desktop hybride.
- [ ] Mode entièrement local sur mobile.
