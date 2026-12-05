import { Request, Response } from 'express';
import crypto from 'crypto';
import { db } from '../db/knex';

const canAccessProject = async (projectId: string, userId: string) =>
  !!await db('project_members').where({ projectId, userId }).first();

const parseLocation = (value: unknown) => {
  if (!value) return null;
  if (typeof value === 'object') return value;
  try { return JSON.parse(String(value)); } catch { return null; }
};

export const listFieldNotes = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { projectId } = req.params;
    if (!await canAccessProject(projectId, userId)) return res.status(403).json({ error: 'Accès non autorisé' });

    const query = db('field_notes').where({ project_id: projectId });
    if (req.query.type) query.andWhere({ type: String(req.query.type).toUpperCase() });
    if (req.query.startDate) query.andWhere('created_at', '>=', new Date(String(req.query.startDate)));
    if (req.query.endDate) query.andWhere('created_at', '<=', new Date(String(req.query.endDate)));

    const rows = await query.orderBy('created_at', 'desc');
    const fieldNotes = rows.map(row => ({
      ...row,
      projectId: row.project_id,
      userId: row.user_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      location: parseLocation(row.location),
    }));
    res.json({ success: true, data: { fieldNotes } });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const createFieldNote = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { projectId, title, content, type, location, deviceId } = req.body;
    if (!projectId) return res.status(400).json({ error: 'Projet requis' });
    if (!await canAccessProject(projectId, userId)) return res.status(403).json({ error: 'Accès non autorisé' });
    if (!String(title || '').trim() || !String(content || '').trim()) {
      return res.status(400).json({ error: 'Titre et contenu requis' });
    }

    const requestedId = typeof req.body.id === 'string' ? req.body.id.trim() : '';
    const note = {
      id: requestedId || crypto.randomUUID(),
      title: String(title).trim(),
      content: String(content).trim(),
      type: ['OBSERVATION', 'INTERVIEW', 'REFLECTION', 'PHOTO', 'AUDIO', 'VIDEO', 'DOCUMENT'].includes(type) ? type : 'OBSERVATION',
      location: location?.lat !== undefined && location?.lng !== undefined ? JSON.stringify(location) : null,
      project_id: projectId,
      user_id: userId,
      device_id: String(deviceId || '').trim() || null,
      is_synced: true,
      sync_version: 1,
    };
    await db('field_notes').insert(note).onConflict('id').ignore();

    const saved = await db('field_notes')
      .where({ id: note.id, project_id: projectId, user_id: userId })
      .first();
    if (!saved) return res.status(409).json({ error: 'Identifiant de note déjà utilisé' });

    res.status(201).json({ success: true, data: { ...saved, location: parseLocation(saved.location) } });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const updateFieldNote = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const note = await db('field_notes').where({ id: req.params.id, user_id: userId }).first();
    if (!note) return res.status(404).json({ error: 'Note introuvable' });
    if (!await canAccessProject(note.project_id, userId)) return res.status(403).json({ error: 'Accès non autorisé' });

    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
      is_synced: true,
      sync_version: Number(note.sync_version || 1) + 1,
    };
    if (req.body.title !== undefined) {
      const title = String(req.body.title).trim();
      if (!title) return res.status(400).json({ error: 'Titre requis' });
      updates.title = title;
    }
    if (req.body.content !== undefined) {
      const content = String(req.body.content).trim();
      if (!content) return res.status(400).json({ error: 'Contenu requis' });
      updates.content = content;
    }
    if (req.body.type !== undefined) {
      updates.type = ['OBSERVATION', 'INTERVIEW', 'REFLECTION', 'PHOTO', 'AUDIO', 'VIDEO', 'DOCUMENT'].includes(req.body.type)
        ? req.body.type
        : 'OBSERVATION';
    }
    if (req.body.location !== undefined) {
      updates.location = req.body.location?.lat !== undefined && req.body.location?.lng !== undefined
        ? JSON.stringify(req.body.location)
        : null;
    }

    await db('field_notes').where({ id: note.id }).update(updates);
    const updated = await db('field_notes').where({ id: note.id }).first();
    res.json({ success: true, data: { ...updated, location: parseLocation(updated.location) } });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteFieldNote = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const note = await db('field_notes').where({ id: req.params.id, user_id: userId }).first();
    if (!note) return res.status(404).json({ error: 'Note introuvable' });
    if (!await canAccessProject(note.project_id, userId)) return res.status(403).json({ error: 'Accès non autorisé' });
    await db('field_notes').where({ id: req.params.id }).delete();
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const syncFieldNotes = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { projectId } = req.params;
    if (!await canAccessProject(projectId, userId)) return res.status(403).json({ error: 'Accès non autorisé' });
    const notes = Array.isArray(req.body.notes) ? req.body.notes : [];

    for (const note of notes) {
      const id = typeof note?.id === 'string' ? note.id.trim() : '';
      if (!id) continue;
      const existing = await db('field_notes').where({ id }).first();
      if (existing && (existing.project_id !== projectId || existing.user_id !== userId)) {
        return res.status(409).json({ error: 'Identifiant de note déjà utilisé dans un autre projet ou par un autre utilisateur' });
      }
    }

    let imported = 0;

    for (const note of notes) {
      if (!String(note.title || '').trim() || !String(note.content || '').trim()) continue;
      const id = String(note.id || crypto.randomUUID());
      await db('field_notes').insert({
        id,
        title: String(note.title).trim(),
        content: String(note.content).trim(),
        type: ['OBSERVATION', 'INTERVIEW', 'REFLECTION', 'PHOTO', 'AUDIO', 'VIDEO', 'DOCUMENT'].includes(note.type)
          ? note.type
          : 'OBSERVATION',
        location: note.location?.lat !== undefined && note.location?.lng !== undefined ? JSON.stringify(note.location) : null,
        project_id: projectId,
        user_id: userId,
        device_id: String(note.deviceId || '').trim() || null,
        is_synced: true,
        sync_version: Number(note.syncVersion || 1),
        created_at: note.createdAt ? new Date(note.createdAt) : new Date(),
      }).onConflict('id').ignore();

      const saved = await db('field_notes')
        .where({ id, project_id: projectId, user_id: userId })
        .first();
      if (!saved) return res.status(409).json({ error: 'Identifiant de note déjà utilisé' });
      imported++;
    }
    res.json({ success: true, imported });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
