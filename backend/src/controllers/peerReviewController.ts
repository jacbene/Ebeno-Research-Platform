import { Request, Response } from 'express';
import crypto from 'crypto';
import { db } from '../db/knex';

const canAccessProject = async (projectId: string, userId: string) =>
  !!await db('project_members').where({ projectId, userId }).first();

export const listSubmissions = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { projectId } = req.params;
    if (!await canAccessProject(projectId, userId)) return res.status(403).json({ error: 'Accès non autorisé' });

    const submissions = await db('peer_review_submissions').where({ project_id: projectId }).orderBy('created_at', 'desc');
    const result = await Promise.all(submissions.map(async submission => ({
      ...submission,
      reviews: await db('peer_reviews')
        .leftJoin('users', 'peer_reviews.reviewer_id', 'users.id')
        .where({ submission_id: submission.id })
        .select(
          'peer_reviews.*',
          'users.name as reviewer_name',
          'users.email as reviewer_email'
        ),
    })));
    res.json({ success: true, submissions: result });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const createSubmission = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { projectId } = req.params;
    if (!await canAccessProject(projectId, userId)) return res.status(403).json({ error: 'Accès non autorisé' });
    const title = String(req.body.title || '').trim();
    const draft = String(req.body.draft || '').trim();
    if (!title || !draft) return res.status(400).json({ error: 'Titre et brouillon requis' });

    const submission = {
      id: crypto.randomUUID(),
      project_id: projectId,
      author_id: userId,
      title,
      draft,
      status: 'SUBMITTED',
      version: 1,
    };
    await db('peer_review_submissions').insert(submission);
    res.status(201).json({ success: true, submission });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const addReviewer = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const submission = await db('peer_review_submissions').where({ id: req.params.submissionId }).first();
    if (!submission) return res.status(404).json({ error: 'Soumission introuvable' });
    if (!await canAccessProject(submission.project_id, userId)) return res.status(403).json({ error: 'Accès non autorisé' });
    if (submission.author_id !== userId) return res.status(403).json({ error: 'Seul l’auteur peut assigner des relecteurs' });

    const reviewerEmail = String(req.body.email || '').trim().toLowerCase();
    if (!reviewerEmail) return res.status(400).json({ error: 'Email du relecteur requis' });
    const reviewer = await db('users').where({ email: reviewerEmail }).first();
    if (!reviewer) return res.status(404).json({ error: 'Utilisateur introuvable' });
    if (!await db('project_members').where({ projectId: submission.project_id, userId: reviewer.id }).first()) {
      return res.status(400).json({ error: 'Le relecteur doit être membre du projet' });
    }

    await db('peer_reviews').insert({
      id: crypto.randomUUID(),
      submission_id: submission.id,
      reviewer_id: reviewer.id,
    }).onConflict(['submission_id', 'reviewer_id']).ignore();
    res.status(201).json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const submitReview = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const review = await db('peer_reviews').where({ submission_id: req.params.submissionId, reviewer_id: userId }).first();
    if (!review) return res.status(403).json({ error: 'Vous n’êtes pas assigné à cette relecture' });

    const decision = String(req.body.decision || '').toUpperCase();
    if (!['APPROVE', 'REVISION', 'REJECT'].includes(decision)) {
      return res.status(400).json({ error: 'Décision invalide' });
    }
    const comments = String(req.body.comments || '').trim();
    await db('peer_reviews').where({ id: review.id }).update({
      decision,
      comments,
      submitted_at: new Date().toISOString(),
    });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteSubmission = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const submission = await db('peer_review_submissions').where({ id: req.params.submissionId }).first();
    if (!submission) return res.status(404).json({ error: 'Soumission introuvable' });
    if (submission.author_id !== userId) return res.status(403).json({ error: 'Seul l’auteur peut supprimer la soumission' });
    await db('peer_review_submissions').where({ id: submission.id }).delete();
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
