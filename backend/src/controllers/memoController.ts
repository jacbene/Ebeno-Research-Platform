// backend/src/controllers/memoController.ts
import { Request, Response } from 'express';
import { db } from '../db/knex';
import { logActivity } from '../services/activityService';
import { emitGlobal } from '../socketManager';
import { detectLanguage } from '../services/languageDetectionService';

// ✅ Helper : vérifier que l'user est membre du projet
const isProjectMember = async (projectId: string, userId: string): Promise<boolean> => {
  const project = await db('projects').where({ id: projectId }).first();
  if (project?.userId === userId) return true;
  const member = await db('project_members')
    .where({ projectId, userId })
    .first();
  return !!member;
};

const getMemoTrace = (memo: any) => ({
  ...memo,
  codeId: memo.codeId || null,
  documentId: memo.sourceType === 'file' ? memo.sourceId : null,
  transcriptId: memo.sourceType === 'transcription' ? memo.sourceId : null,
  annotationId: memo.sourceType === 'segment' ? memo.sourceId : null,
});

const validateMemoLinks = async (
  projectId: string,
  userId: string,
  body: any
): Promise<{ codeId: string | null; sourceType: string | null; sourceId: string | null; sourceStartOffset: number | null; sourceEndOffset: number | null }> => {
  let codeId: string | null = null;
  let sourceType: string | null = null;
  let sourceId: string | null = null;
  let sourceStartOffset: number | null = null;
  let sourceEndOffset: number | null = null;

  if (body.codeId) {
    const code = await db('codes').where({ id: body.codeId, projectId }).first();
    if (!code) throw Object.assign(new Error('Code lié introuvable'), { status: 400 });
    codeId = body.codeId;
  }

  if (body.documentId) {
    const file = await db('project_files').where({ id: body.documentId, projectId }).first();
    if (!file) throw Object.assign(new Error('Document lié introuvable'), { status: 400 });
    sourceType = 'file';
    sourceId = body.documentId;
  } else if (body.transcriptId) {
    const transcription = await db('transcriptions').where({ id: body.transcriptId, projectId }).first();
    if (!transcription) throw Object.assign(new Error('Transcription liée introuvable'), { status: 400 });
    sourceType = 'transcription';
    sourceId = body.transcriptId;
  } else if (body.annotationId) {
    const segment = await db('coded_segments').where({ id: body.annotationId }).first();
    if (!segment) throw Object.assign(new Error('Passage lié introuvable'), { status: 400 });
    const source = segment.document_type === 'file'
      ? await db('project_files').where({ id: segment.document_id, projectId }).first()
      : segment.document_type === 'memo'
        ? await db('memos').where({ id: segment.document_id, projectId }).first()
        : await db('transcriptions').where({ id: segment.document_id, projectId }).first();
    if (!source) throw Object.assign(new Error('Source du passage introuvable'), { status: 400 });
    sourceType = 'segment';
    sourceId = body.annotationId;
    sourceStartOffset = segment.start_offset;
    sourceEndOffset = segment.end_offset;
  }

  return { codeId, sourceType, sourceId, sourceStartOffset, sourceEndOffset };
};

// ============================================================
// LISTE DES MEMOS (filtrés par user + projet)
// ============================================================
export const getMemos = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) return res.status(401).json({ error: 'Non authentifié' });

    const { projectId } = req.query;

    // ✅ Si projectId fourni → tous les memos du projet (après vérif membre)
    if (projectId) {
      const isMember = await isProjectMember(projectId as string, userId);
      if (!isMember) {
        return res.status(403).json({ error: 'Vous n\'êtes pas membre de ce projet' });
      }

      const memos = await db('memos')
        .where({ projectId: projectId as string })
        .whereNull('deletedAt')
        .orderBy('createdAt', 'desc');

      return res.json(memos.map(getMemoTrace));
    }

    // ✅ Sinon → uniquement les memos de l'user (page perso)
    const memos = await db('memos')
      .where({ userId })
      .whereNull('deletedAt')
      .orderBy('createdAt', 'desc');

    res.json(memos.map(getMemoTrace));
  } catch (error) {
    console.error('Erreur getMemos:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des memos' });
  }
};

// ============================================================
// RÉCUPÉRER UN MEMO (vérifier la propriété)
// ============================================================
export const getMemoById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.id;
    if (!userId) return res.status(401).json({ error: 'Non authentifié' });

    const memo = await db('memos').where({ id }).first();
    if (!memo) {
      return res.status(404).json({ error: 'Memo non trouvé' });
    }
    if (memo.projectId && !(await isProjectMember(memo.projectId, userId))) {
      return res.status(403).json({ error: 'Vous n\'êtes pas membre de ce projet' });
    }
    if (!memo.projectId && memo.userId !== userId) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }
    res.json(getMemoTrace(memo));
  } catch (error) {
    console.error('Erreur getMemoById:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du memo' });
  }
};

// ============================================================
// CRÉER UN MEMO (avec projectId + détection langue)
// ============================================================
export const createMemo = async (req: Request, res: Response) => {
  try {
    const { title, content, projectId } = req.body;
    const user = (req as any).user;
    const userId = user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Non authentifié' });
    }

    if (!title || !content) {
      return res.status(400).json({ error: 'Titre et contenu requis' });
    }

    if (projectId && typeof projectId !== 'string') {
      return res.status(400).json({ error: 'Identifiant de projet invalide' });
    }

    if (projectId && !(await isProjectMember(projectId, userId))) {
      return res.status(403).json({ error: "Vous n'êtes pas membre de ce projet" });
    }

    const trace = projectId
      ? await validateMemoLinks(projectId, userId, req.body)
      : { codeId: null, sourceType: null, sourceId: null, sourceStartOffset: null, sourceEndOffset: null };

    const id = `${Date.now()}-${Math.random().toString(36).substring(7)}`;
    const now = new Date().toISOString();

    // ✅ Détection automatique de la langue
    const detection = detectLanguage(content);

    await db('memos').insert({
      id,
      title: title.trim(),
      content: content.trim(),
      userId,
      projectId: projectId || null,
      codeId: trace.codeId,
      sourceType: trace.sourceType,
      sourceId: trace.sourceId,
      sourceStartOffset: trace.sourceStartOffset,
      sourceEndOffset: trace.sourceEndOffset,
      language: detection.language,     // ✅ 'fr' | 'en' | 'es' | ... | null
      createdAt: now,
      updatedAt: now,
    });

    const memo = await db('memos').where({ id }).first();

    if (projectId) {
  emitGlobal('memo-created', {
  projectId,
  memo,
  title: memo?.title || 'Sans titre',           // ✅ Titre à la racine
  memoTitle: memo?.title || 'Sans titre',       // ✅ Double sécurité
  actorId: userId,
  actorName: user?.name || user?.email || 'Utilisateur',
  timestamp: new Date().toISOString(),
});

      await logActivity({
        projectId,
        userId,
        userName: user?.name || user?.email,
        action: 'memo-created',
        targetType: 'memo',
        targetId: id,
        targetName: title.trim(),
        metadata: { language: detection.language, confidence: detection.confidence },
      });
    }

    res.status(201).json({
      message: 'Memo créé avec succès',
      memo: getMemoTrace(memo),
    });
  } catch (error) {
    console.error('Erreur createMemo:', error);
    const status = (error as any)?.status;
    if (status === 400) return res.status(400).json({ error: (error as Error).message });
    res.status(500).json({ error: 'Erreur lors de la création du memo' });
  }
};

// ============================================================
// METTRE À JOUR UN MEMO (re-détecte la langue si contenu changé)
// ============================================================
export const updateMemo = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;
    const userId = (req as any).user?.id;

    if (!userId) return res.status(401).json({ error: 'Non authentifié' });

    const existing = await db('memos').where({ id, userId }).first();
    if (!existing) {
      return res.status(404).json({ error: 'Memo non trouvé' });
    }

    const traceInput = {
      codeId: req.body.codeId !== undefined ? req.body.codeId : existing.codeId,
      documentId: req.body.documentId !== undefined
        ? req.body.documentId
        : existing.sourceType === 'file' ? existing.sourceId : undefined,
      transcriptId: req.body.transcriptId !== undefined
        ? req.body.transcriptId
        : existing.sourceType === 'transcription' ? existing.sourceId : undefined,
      annotationId: req.body.annotationId !== undefined
        ? req.body.annotationId
        : existing.sourceType === 'segment' ? existing.sourceId : undefined,
    };
    const trace = existing.projectId
      ? await validateMemoLinks(existing.projectId, userId, traceInput)
      : { codeId: null, sourceType: null, sourceId: null, sourceStartOffset: null, sourceEndOffset: null };

    const updates: any = {
      title: title?.trim() || existing.title,
      content: content?.trim() || existing.content,
      codeId: trace.codeId,
      sourceType: trace.sourceType,
      sourceId: trace.sourceId,
      sourceStartOffset: trace.sourceStartOffset,
      sourceEndOffset: trace.sourceEndOffset,
      updatedAt: new Date().toISOString(),
    };

    // ✅ Re-détecter la langue si le contenu a changé
    if (content && content.trim() !== existing.content) {
      const detection = detectLanguage(content);
      updates.language = detection.language;
    }

    await db('memos').where({ id, userId }).update(updates);

    const updated = await db('memos').where({ id }).first();
    res.json(getMemoTrace(updated));
  } catch (error) {
    console.error('Erreur updateMemo:', error);
    const status = (error as any)?.status;
    if (status === 400) return res.status(400).json({ error: (error as Error).message });
    res.status(500).json({ error: 'Erreur lors de la mise à jour' });
  }
};

// ============================================================
// SUPPRIMER UN MEMO
// ============================================================
export const deleteMemo = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.id;
    if (!userId) return res.status(401).json({ error: 'Non authentifié' });

    const memo = await db('memos').where({ id, userId }).first();
    if (!memo) {
      return res.status(404).json({ error: 'Memo non trouvé' });
    }

    await db('memos').where({ id, userId }).delete();

    if (memo.projectId) {
      emitGlobal('memo-deleted', { projectId: memo.projectId, id });
    }

    res.json({ message: 'Memo supprimé avec succès' });
  } catch (error) {
    console.error('Erreur deleteMemo:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression' });
  }
};
