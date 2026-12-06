# Accessibilité — Ebeno Research Platform

**Version :** 2.7.0
**Dernière mise à jour :** 6 décembre 2026
**Objectif :** WCAG 2.2 niveau AA pour les parcours essentiels
**Statut :** document de référence a11y

---

## 1. État actuel (audit Décembre 2026)

### 1.1 Points forts

| Élément | Statut |
|---|---|
| `lang="fr"` + `hreflang` (fr, en, es) | ✅ |
| Meta viewport responsive | ✅ |
| **Skip link** "Aller au contenu principal" | ✅ |
| Focus visible global (`:focus-visible`) | ✅ |
| `aria-live` (3 régions) | ✅ |
| Rôles ARIA (dialog, status, alert, tablist, etc.) | ✅ |
| `prefers-reduced-motion` respecté | ✅ |
| Dark mode (`darkMode: 'class'`) | ✅ |
| Labels formulaires (84 pour 66 inputs) | ✅ |

### 1.2 Améliorations récentes (v2.7.0)

- **+12 aria-labels** sur boutons d'icônes critiques
- **+2 aria-pressed** sur toggles (mode groupé, sidebar)
- **+1 aria-expanded** sur menu mobile

---

## 2. Règles à respecter (contributions futures)

### 2.1 Boutons d'icônes

**Tout `<button>` sans texte visible DOIT avoir un `aria-label`.**

```tsx
// ❌ Mauvais
<button onClick={onClose}>×</button>

// ✅ Bon
<button onClick={onClose} aria-label="Fermer">×</button>

Composant recommandé : <IconButton label="..." onClick={...}> (à créer dans v2.8).

2.2 Toggles / états

Pour les boutons à bascule, ajouter aria-pressed ou aria-expanded :

2.2 Toggles / états

Pour les boutons à bascule, ajouter aria-pressed ou aria-expanded :
// ✅ Bon
<button
  aria-pressed={viewMode === 'grouped'}
  onClick={() => setViewMode('grouped')}
>
  Groupé
</button>
// ✅ Bon
<button
  aria-pressed={viewMode === 'grouped'}
  onClick={() => setViewMode('grouped')}
>
  Groupé
</button>

2.3 Modales

Chaque modale doit avoir :

· role="dialog"
· aria-modal="true"
· aria-labelledby pointant vers le titre
· Focus trap (Tab reste dans la modale)
· Échap ferme la modale
· Focus initial sur le premier élément interactif
· Retour du focus à l'élément déclencheur à la fermeture

État actuel :

· ✅ TextCoder : complet
· 🟡 ConfirmModal : à compléter (focus trap + Échap)
· 🟡 PaymentModal : à compléter
· 🟡 InstallBanner / CookieConsentBanner : à compléter

2.4 Formulaires

· Chaque <input> doit avoir un <label htmlFor> ou aria-label
· Les erreurs doivent être annoncées (role="alert" ou aria-live="polite")
· Les champs required doivent avoir aria-required="true" (ou l'attribut HTML)

2.5 Images

· <img alt="..."> : décrire le contenu si informatif
· <img alt=""> : vide si décoratif
· <svg aria-label="..."> : rôles et labels pour SVG interactifs

2.6 Contrastes

· Texte normal : ratio ≥ 4.5:1
· Texte large (> 18pt) : ratio ≥ 3:1
· Éléments non-textuels (bordures, icônes) : ratio ≥ 3:1

Outils : https://webaim.org/resources/contrastchecker/

---

3. Tests manuels (à faire sur desktop)

3.1 Navigation clavier

1. Tab : parcourir tous les éléments interactifs
   · ✅ Focus visible (outline indigo)
   · ✅ Ordre logique
2. Shift+Tab : parcours inverse
3. Entrée : activer le bouton
4. Espace : activer le bouton
5. Échap : fermer les modales
6. Flèches : naviguer dans les listes/tabs

3.2 Lecteur d'écran

Windows (NVDA) :

1. Installer NVDA : https://www.nvaccess.org/
2. Activer NVDA (Ctrl+Alt+N)
3. Naviguer avec Tab, flèches
4. Vérifier que chaque bouton est annoncé (nom + rôle)

macOS (VoiceOver) :

1. Activer VoiceOver (Cmd+F5)
2. Naviguer avec VO+flèches
3. Vérifier les annonces

3.3 Zoom

1. Chrome : Ctrl+Plus (jusqu'à 200%)
2. Vérifier que le texte reste lisible
3. Vérifier qu'aucun contenu n'est coupé

3.4 Contrastes

1. Ouvrir Chrome DevTools → Lighthouse → Accessibilité
2. Score cible : ≥ 90

---

4. Tests automatisés (recommandé)

4.1 axe-core (à installer dans v2.8)

```bash
cd frontend
npm install -D @axe-core/react axe-core
```

4.2 CI/CD

Ajouter un job GitHub Actions qui lance axe-core sur les pages publiques.

---

5. Roadmap a11y

✅ Décembre 2026 (v2.7.0)

· 12 aria-labels critiques
· Documentation ACCESSIBILITY.md

🟡 Janvier 2027 (v2.8.0)

· Composant IconButton réutilisable
· Focus trap dans les 4 modales manquantes
· axe-core en CI

🔴 Février 2027 (v2.9.0)

· Audit WCAG 2.2 AA complet
· Tests NVDA/VoiceOver documentés
· Score Lighthouse Accessibility ≥ 95

---

6. Contact

· DPO : contact@ebenoresearch.com
· Support : contact@ebenoresearch.com
· Référence WCAG 2.2 : https://www.w3.org/TR/WCAG22/

---

Fin du document.
