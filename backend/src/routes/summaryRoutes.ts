import { Router } from 'express';
import {
  generateDocumentSummary,
  getDocumentSummaryTrace,
  getProjectSummaries,
  updateDocumentSummaryStatus,
} from '../services/summaryService';
import { authenticate } from '../middleware/auth';

const router = Router();

// Types de documents autorisés
const DOCUMENT_TYPES = ['transcription', 'memo', 'file'] as const;
type DocumentType = typeof DOCUMENT_TYPES[number];

// Récupérer tous les résumés d'un projet
router.get('/project/:projectId', authenticate, async (req, res) => {
  try {
    const userId = (req as any).user?.id;
    const { projectId } = req.params;
    const summaries = await getProjectSummaries(projectId, userId);
    res.json({ success: true, data: summaries });
  } catch (error: any) {
    console.error('Erreur récupération résumés:', error);
    res.status(500).json({ error: error.message || 'Erreur serveur' });
  }
});

// Générer un résumé pour un document
router.post('/:type/:id', authenticate, async (req, res) => {
  try {
    const userId = (req as any).user?.id;
    const { type, id } = req.params;

    if (!DOCUMENT_TYPES.includes(type as DocumentType)) {
      return res.status(400).json({ error: 'Type de document invalide' });
    }

    const validType = type as DocumentType;
    const result = await generateDocumentSummary(id, validType, userId);

    res.json({
      success: true,
      summary: result.summary,
      provider: result.provider || null,
      mode: result.mode || null,
      status: result.status,
      source: { type, id },
      disclaimer: 'Suggestion automatique à vérifier dans la source. Aucune validation scientifique automatique.',
      quota: result.quota,
    });
  } catch (error: any) {
    console.error('Erreur génération résumé:', error);

    // ✅ Gestion spécifique du dépassement de quota IA
    if (error.code === 'QUOTA_EXCEEDED') {
      return res.status(403).json({
        success: false,
        code: 'QUOTA_EXCEEDED',
        error: 'Quota IA épuisé',
        message: error.message,
        limit: error.limit,
        used: error.used,
      });
    }

    res.status(500).json({ error: error.message || 'Erreur serveur' });
  }
});

// Récupérer un résumé existant
router.get('/:type/:id', authenticate, async (req, res) => {
  try {
    const { type, id } = req.params;
    const userId = (req as any).user?.id;

    if (!DOCUMENT_TYPES.includes(type as DocumentType)) {
      return res.status(400).json({ error: 'Type de document invalide' });
    }

    const trace = await getDocumentSummaryTrace(id, type as DocumentType, userId);
    if (!trace) {
      return res.status(404).json({ error: 'Document ou résumé introuvable' });
    }
    res.json({
      summary: trace?.summary || null,
      provider: trace?.provider || null,
      mode: trace?.mode || null,
      updatedAt: trace?.updatedAt || null,
      source: { type, id },
      status: trace?.status || 'suggested',
      disclaimer: 'Suggestion automatique à vérifier dans la source.',
    });
  } catch (error: any) {
    console.error('Erreur récupération résumé:', error);
    res.status(500).json({ error: error.message || 'Erreur serveur' });
  }
});

router.patch('/:type/:id/status', authenticate, async (req, res) => {
  try {
    const userId = (req as any).user?.id;
    const { type, id } = req.params;
    const status = String(req.body.status || '');

    if (!DOCUMENT_TYPES.includes(type as DocumentType)) {
      return res.status(400).json({ error: 'Type de document invalide' });
    }
    if (!['suggested', 'validated', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Statut invalide' });
    }

    const updated = await updateDocumentSummaryStatus(
      id,
      type as DocumentType,
      userId,
      status as 'suggested' | 'validated' | 'rejected'
    );
    if (!updated) {
      return res.status(404).json({ error: 'Résumé introuvable ou accès non autorisé' });
    }
    res.json({ success: true, status });
  } catch (error: any) {
    console.error('Erreur mise à jour statut résumé:', error);
    res.status(500).json({ error: error.message || 'Erreur serveur' });
  }
});

export default router;
