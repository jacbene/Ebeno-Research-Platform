// backend/src/services/projectSeedService.ts
import { db } from '../db/knex';
import { logger } from '../utils/logger';
import { generateId } from '../utils/generateId';

/**
 * Seed un projet avec du contenu d'exemple selon le template choisi.
 * Ne fait rien pour 'blank' ou tout template inconnu.
 */
export const seedProjectTemplate = async (
  projectId: string,
  userId: string,
  template: string
): Promise<void> => {
  const now = new Date().toISOString();

  try {
    switch (template) {
      case 'interview':
        await seedInterview(projectId, userId, now);
        break;
      case 'observation':
        await seedObservation(projectId, userId, now);
        break;
      case 'document':
        await seedDocument(projectId, userId, now);
        break;
      case 'team':
        await seedTeam(projectId, userId, now);
        break;
      // 'blank' et inconnu : pas de seed
      default:
        return;
    }
    logger.info(`✅ [seed] Template "${template}" appliqué au projet ${projectId}`);
  } catch (err: any) {
    // Non-bloquant : si le seed échoue, le projet reste créé
    logger.warn(`⚠️ [seed] Échec seed template "${template}" pour ${projectId}: ${err.message}`);
  }
};

// ============================================================
// Helpers
// ============================================================

const insertCode = async (
  projectId: string,
  userId: string,
  name: string,
  description: string,
  color: string,
  now: string
) => {
  await db('codes').insert({
    id: generateId('code'),
    name,
    description,
    color,
    projectId,
    userId,
    createdAt: now,
    updatedAt: now,
  });
};

const insertMemo = async (
  projectId: string,
  userId: string,
  title: string,
  content: string,
  now: string
) => {
  await db('memos').insert({
    id: generateId('memo'),
    title,
    content,
    userId,
    projectId,
    createdAt: now,
    updatedAt: now,
  });
};

// ============================================================
// Template : Entretien
// ============================================================

const seedInterview = async (projectId: string, userId: string, now: string) => {
  // 3 codes
  await insertCode(projectId, userId, 'Motivation', 'Raisons et intentions exprimées par la personne interrogée.', '#4A6CF7', now);
  await insertCode(projectId, userId, 'Obstacles', 'Freins, difficultés ou contraintes mentionnés.', '#EF4444', now);
  await insertCode(projectId, userId, 'Contexte', 'Éléments de contexte (lieu, situation, parcours).', '#10B981', now);

  // Mémo 1 : guide de démarrage
  await insertMemo(
    projectId,
    userId,
    '📖 Guide de démarrage — Entretien',
    `Bienvenue dans votre projet d'entretien.

## Étapes suivantes

1. **Importer vos sources** — Uploadez vos transcriptions (TXT, PDF, DOCX) ou enregistrements audio.
2. **Coder vos extraits** — Sélectionnez un passage de texte et appliquez-lui un code (Motivation, Obstacles, Contexte ou un des vôtres).
3. **Écrire des mémos** — Capturez vos réflexions analytiques dans des mémos liés au projet.
4. **Analyser** — Utilisez l'onglet Analyse pour visualiser la fréquence des codes et les co-occurrences.
5. **Exporter** — Générez un rapport PDF ou CSV pour partager vos résultats.

## Codes pré-créés

- **Motivation** (bleu) — Raisons et intentions
- **Obstacles** (rouge) — Freins et contraintes
- **Contexte** (vert) — Éléments contextuels

Vous pouvez modifier, ajouter ou supprimer ces codes à tout moment.`,
    now
  );

  // Mémo 2 : extrait d'exemple à coder
  await insertMemo(
    projectId,
    userId,
    '📝 Extrait d\'entretien — À coder',
    `Voici un extrait fictif pour vous familiariser avec le codage :

> « J'ai commencé cette recherche parce que je voulais comprendre comment les étudiants utilisent réellement les outils numériques au quotidien. Au début, j'ai eu du mal à recruter des participants — beaucoup trouvaient le sujet trop abstrait. Mais une fois les premiers entretiens réalisés, la richesse des récits m'a surpris. Le contexte universitaire joue beaucoup : entre les cours et le travail, ils n'ont pas toujours le temps de s'investir. »

**Exercice** : sélectionnez un passage (ex: « beaucoup trouvaient le sujet trop abstrait ») et appliquez-lui le code « Obstacles ». Puis un autre passage pour « Motivation ».`,
    now
  );
};

// ============================================================
// Template : Observation
// ============================================================

const seedObservation = async (projectId: string, userId: string, now: string) => {
  await insertCode(projectId, userId, 'Contexte spatial', 'Description des lieux, ambiances, configurations physiques.', '#4A6CF7', now);
  await insertCode(projectId, userId, 'Interaction sociale', 'Échanges, rituels, dynamiques entre personnes.', '#10B981', now);

  await insertMemo(
    projectId,
    userId,
    '📖 Guide de démarrage — Observation',
    `Bienvenue dans votre projet d'observation.

## Étapes suivantes

1. **Ajouter vos notes de terrain** — Créez un mémo par session d'observation, ou importez vos fichiers.
2. **Coder les scènes** — Utilisez les codes Contexte spatial / Interaction sociale, ou créez les vôtres.
3. **Géolocaliser** (optionnel) — Utilisez le module Données de terrain pour ajouter coordonnées et photos.
4. **Analyser** — Comparez les occurrences entre sessions et lieux.
5. **Exporter** — Partagez vos observations documentées.`,
    now
  );

  await insertMemo(
    projectId,
    userId,
    '📝 Notes de terrain — Exemple',
    `**Session 1 — 05/12/2026 — Cafétéria du campus, 12h30**

La cafétéria est bondée. Les étudiants se répartissent par groupes de 3-5 autour des tables. On remarque une séparation nette : les tables du fond sont occupées par les mêmes groupes chaque jour (rituel). Les échanges sont animés, ponctués d'éclats de rire.

Une étudiante seule, près de la fenêtre, travaille sur son ordinateur. Elle est interrompue toutes les 10-15 minutes par des connaissances qui viennent la saluer brièvement.

**Observation** : la cafétéria fonctionne comme un espace de socialisation informelle où les frontières de groupes sont à la fois stables et poreuses.`,
    now
  );
};

// ============================================================
// Template : Analyse documentaire
// ============================================================

const seedDocument = async (projectId: string, userId: string, now: string) => {
  await insertCode(projectId, userId, 'Argument principal', 'Thèse défendue par le document.', '#4A6CF7', now);
  await insertCode(projectId, userId, 'Source citée', 'Références et autorités mobilisées.', '#F59E0B', now);

  await insertMemo(
    projectId,
    userId,
    '📖 Guide de démarrage — Analyse documentaire',
    `Bienvenue dans votre projet d'analyse documentaire.

## Étapes suivantes

1. **Importer votre corpus** — Uploadez vos PDF, DOCX ou TXT (articles, rapports, archives).
2. **Lire et coder** — Annotez les arguments principaux et les sources citées.
3. **Comparer** — Utilisez l'onglet Analyse pour croiser les arguments entre documents.
4. **Rédiger** — Consignez vos synthèses dans des mémos.
5. **Exporter** — Générez un rapport de synthèse.`,
    now
  );

  await insertMemo(
    projectId,
    userId,
    '📝 Corpus — À compléter',
    `Ce projet est prêt à recevoir vos documents.

**Types de sources acceptés** : PDF, DOCX, TXT, MD.
**Taille maximale** : 100 MB par fichier.

Une fois votre premier document importé, vous pourrez :
- Extraire automatiquement le texte (PDF/DOCX)
- Sélectionner et coder des passages
- Demander à l'IA un résumé ou une extraction d'entités

**Conseil** : commencez par 2-3 documents pour tester le flux, puis étendez.`,
    now
  );
};

// ============================================================
// Template : Projet d'équipe
// ============================================================

const seedTeam = async (projectId: string, userId: string, now: string) => {
  await insertMemo(
    projectId,
    userId,
    '📖 Guide de démarrage — Projet d\'équipe',
    `Bienvenue dans votre projet collaboratif.

## Étapes suivantes

1. **Inviter vos collègues** — Depuis les paramètres du projet (onglet Membres), invitez par email.
2. **Définir les rôles** — Owner, Admin, Member : chaque rôle a des permissions différentes.
3. **Partager les sources** — Tous les membres voient les fichiers et transcriptions du projet.
4. **Collaborer en temps réel** — L'édition collaborative est synchronisée (Socket.IO).
5. **Suivre l'activité** — L'onglet Activité liste toutes les actions des membres.

## Bonnes pratiques

- Un mémo par réunion d'équipe pour tracer les décisions
- Codes partagés pour homogénéiser l'analyse
- Exports réguliers pour archivage`,
    now
  );
};
