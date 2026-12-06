# Guide Mobile / Tablette — Ebeno Research Platform

**Version :** 2.6.0  
**Dernière mise à jour :** 6 décembre 2026  
**Public :** Chercheurs, doctorants, équipes terrain  
**Statut :** document de référence UX mobile

---

## 1. Philosophie

Ebeno Research Platform est une **Progressive Web App (PWA)** qui s'installe sur mobile et tablette. L'expérience est optimisée selon le device.

| Device | Usage principal | Tâches essentielles |
|---|---|---|
| **Mobile** (< 480px) | Terrain, capture rapide | Notes de terrain, photos, upload audio, consultation |
| **Tablette** (480-1024px) | Terrain + analyse légère | Idem mobile + codage rapide, lecture de transcriptions |
| **Desktop** (> 1024px) | Analyse complète | Tout : codage, visualisations, exports, admin |

---

## 2. Tâches essentielles par device

### 2.1 Mobile — Tâches supportées

- ✅ **Créer une note de terrain** (mémos courts, avec géolocalisation)
- ✅ **Upload audio** (enregistrement d'entretien via le téléphone)
- ✅ **Upload document** (photo → PDF, ou fichier existant)
- ✅ **Consulter un projet** (liste des fichiers, transcriptions)
- ✅ **Chat IA** (lecture + questions courtes)
- ✅ **Notifications** (push VAPID)
- ✅ **Brouillons automatiques** (mémos non sauvegardés restaurés)

### 2.2 Mobile — Tâches partielles

- 🟡 **Codage de texte** (possible mais zoom nécessaire)
- 🟡 **Édition de document** (texte long → privilégier desktop)
- 🟡 **Visualisations** (graphiques lisibles mais petits)

### 2.3 Mobile — Non supporté

- ❌ **Administration** (gestion utilisateurs, modération, emails broadcast)
- ❌ **Exports massifs** (PDF/Word de plusieurs documents)
- ❌ **Paramètres avancés** (webhooks, SSO, facturation)

---

## 3. Installation PWA

### 3.1 Android (Chrome)

1. Ouvre https://ebenoresearch.com dans Chrome
2. Menu (⋮) → **Installer l'application** (ou "Ajouter à l'écran d'accueil")
3. Confirme → l'icône Ebeno apparaît sur l'écran d'accueil
4. L'app s'ouvre en plein écran (pas de barre d'adresse)

### 3.2 iOS (Safari)

1. Ouvre https://ebenoresearch.com dans **Safari** (pas Chrome, Safari est requis sur iOS)
2. Bouton **Partager** (carré avec flèche vers le haut)
3. **Sur l'écran d'accueil**
4. Confirme → l'icône Ebeno apparaît

> ⚠️ **iOS** : les notifications push ne sont pas supportées par la PWA (limitation Apple). Utiliser un navigateur Android pour les push.

---

## 4. Mode hors ligne

Ebeno fonctionne partiellement **hors ligne** grâce au Service Worker.

### 4.1 Ce qui fonctionne hors ligne

- ✅ **Consultation** des pages déjà visitées (cache Workbox)
- ✅ **Brouillons de mémos** en cours (localStorage)
- ✅ **Notes de terrain** en attente de synchronisation

### 4.2 Ce qui nécessite une connexion

- ❌ Créer/modifier un projet (sauf note de terrain)
- ❌ Upload de fichiers (sauf notes de terrain en attente)
- ❌ Appels IA (Ollama local OU cloud)
- ❌ Transcriptions audio

### 4.3 Synchronisation

**Notes de terrain** :
1. Créer une note hors ligne → sauvegardée en localStorage
2. À la reconnexion, cliquer **"Synchroniser"** dans le panneau "Notes en attente"
3. Les notes sont envoyées au backend
4. Si échec partiel, les notes non-synchronisées restent en local (pas de perte)

**Brouillons de mémo** :
1. Taper du texte → sauvegardé automatiquement (debounce 1s)
2. À la reconnexion, rouvrir le mémo → brouillon restauré
3. Enregistrer → brouillon effacé

---

## 5. Bannière offline

Quand tu perds la connexion, une **bannière orange** apparaît en haut :

    ⚠️ Vous êtes hors ligne. Les brouillons déjà ouverts restent disponibles ;
    les modifications seront synchronisées à la reconnexion.

Elle disparaît automatiquement à la reconnexion.

---

## 6. Bonnes pratiques terrain

### 6.1 Avant de partir sur le terrain

- [ ] **Installer la PWA** (écran d'accueil)
- [ ] **Se connecter** une fois (auth en cache)
- [ ] **Ouvrir le projet** cible (préchargé)
- [ ] **Vérifier** le stockage disponible (≥ 500 MB pour cache)
- [ ] **Tester** la création d'une note de terrain

### 6.2 Pendant la collecte

- [ ] **Créer les notes une par une** (pas de batching)
- [ ] **Sauvegarder régulièrement** (bouton "Sauvegarder" pour notes)
- [ ] **Vérifier** l'indicateur offline (bannière orange)
- [ ] **Noter** la géolocalisation (auto si GPS activé)

### 6.3 Après le terrain

- [ ] **Synchroniser** dès la reconnexion
- [ ] **Vérifier** que les notes sont bien dans le projet
- [ ] **Faire un export** de sauvegarde (CSV/PDF)

---

## 7. Limitations connues

| Limitation | Impact | Contournement |
|---|---|---|
| **iOS push notifications** | Pas de push sur iPhone | Utiliser Android, ou email |
| **Upload > 100 MB** | Limité par le réseau | Compresser, ou uploader depuis desktop |
| **Codage de texte sur mobile** | Zoom nécessaire | Privilégier tablette/desktop |
| **Mode hors ligne partiel** | Pas de sync auto | Cliquer "Synchroniser" manuellement |
| **Cache limité** | 50 entrées API max | Recharger les pages si données manquantes |

---

## 8. Support

- **Documentation** : INSTALL_SELF_HOSTED.md
- **Guide gouvernance** : DATA_GOVERNANCE.md
- **Contact** : contact@ebenoresearch.com

---

**Fin du guide.** Pour toute question : contact@ebenoresearch.com
