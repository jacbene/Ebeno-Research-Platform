// backend/src/controllers/codeController.ts
import { Request, Response } from 'express';
import { db } from '../db/knex';
import { generateThematicAnalysis } from '../services/thematicAnalysisService';

const canAccessProject = async (projectId: string | null | undefined, userId: string) =>
  !!projectId && !!await db('project_members').where({ projectId, userId }).first();

const getDocument = async (documentId: string, documentType: string) => {
  if (documentType === 'transcription') {
    return db('transcriptions').where({ id: documentId }).first();
  }
  if (documentType === 'memo') {
    return db('memos').where({ id: documentId }).first();
  }
  if (documentType === 'file') {
    return db('project_files').where({ id: documentId }).first();
  }
  return undefined;
};

const getDocumentText = (document: any, documentType: string) => {
  if (documentType === 'transcription') return document?.transcriptText || '';
  if (documentType === 'memo') return document?.content || '';
  return document?.extractedText || '';
};

// ✅ Récupérer tous les segments codés d'un document
export const getCodedSegments = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { documentId, documentType } = req.params;
    if (!userId) return res.status(401).json({ error: 'Non authentifié' });
    if (!['transcription', 'memo', 'file'].includes(documentType)) {
      return res.status(400).json({ error: 'Type de document invalide' });
    }
    const document = await getDocument(documentId, documentType);
    if (!document) return res.status(404).json({ error: 'Document introuvable' });
    if (!await canAccessProject(document.projectId, userId)) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }
    const segments = await db('coded_segments')
      .where({ document_id: documentId, document_type: documentType })
      .orderBy('start_offset', 'asc');
    return res.json({ success: true, segments });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

// ✅ Ajouter un nouveau segment codé
export const addCodedSegment = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { documentId, documentType, codeName, color, startOffset, endOffset, selectedText } = req.body;

    if (!userId) return res.status(401).json({ error: 'Non authentifié' });
    if (!['transcription', 'memo', 'file'].includes(documentType)) {
      return res.status(400).json({ error: 'Type de document invalide' });
    }
    if (!documentId || !codeName?.trim()) {
      return res.status(400).json({ error: 'Document et nom du code requis' });
    }
    const start = Number(startOffset);
    const end = Number(endOffset);
    if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end <= start) {
      return res.status(400).json({ error: 'Positions du segment invalides' });
    }
    if (!selectedText?.trim()) {
      return res.status(400).json({ error: 'Texte sélectionné requis' });
    }
    const document = await getDocument(documentId, documentType);
    if (!document) return res.status(404).json({ error: 'Document introuvable' });
    if (!await canAccessProject(document.projectId, userId)) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    const documentText = getDocumentText(document, documentType);
    const slice = documentText.substring(start, end);
    if (!documentText || slice !== String(selectedText).trim()) {
      return res.status(400).json({ error: 'Le texte sélectionné ne correspond plus à sa source' });
    }

    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    await db('coded_segments').insert({
      id,
      document_id: documentId,
      document_type: documentType,
      user_id: userId,
      code_name: codeName.trim(),
      color: color || '#4A6CF7',
      start_offset: start,
      end_offset: end,
      selected_text: selectedText.trim(),
    });

    return res.status(201).json({ success: true, id });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

// ✅ Supprimer un segment
export const deleteCodedSegment = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.id;
    if (!userId) return res.status(401).json({ error: 'Non authentifié' });
    const segment = await db('coded_segments').where({ id }).first();
    if (!segment) return res.status(404).json({ error: 'Segment introuvable' });
    if (segment.user_id !== userId) return res.status(403).json({ error: 'Seul l’auteur du segment peut le supprimer' });
    const document = await getDocument(segment.document_id, segment.document_type);
    if (!document || !await canAccessProject(document.projectId, userId)) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }
    await db('coded_segments').where({ id }).delete();
    return res.json({ success: true });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

// ✅ Récupérer tous les codes agrégés d'un projet (avec compte d'occurrences)
export const getProjectCodes = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const userId = (req as any).user?.id;

    if (!userId) return res.status(401).json({ error: 'Non authentifié' });

    // Vérifier que l'utilisateur est membre du projet
    const isMember = await db('project_members').where({ projectId, userId }).first();
    if (!isMember) return res.status(403).json({ error: 'Accès non autorisé' });

    const transcriptionSegments = await db('coded_segments')
      .join('transcriptions', 'coded_segments.document_id', 'transcriptions.id')
      .where('transcriptions.projectId', projectId)
      .where('coded_segments.document_type', 'transcription')
      .select(
        'coded_segments.id',
        'coded_segments.code_name',
        'coded_segments.color',
        'coded_segments.document_id',
        'coded_segments.start_offset',
        'coded_segments.end_offset',
        'coded_segments.selected_text',
        'transcriptions.title as source_title',
      )
      .select(db.raw("'transcription' as source_type"));

    const memoSegments = await db('coded_segments')
      .join('memos', 'coded_segments.document_id', 'memos.id')
      .where('memos.projectId', projectId)
      .where('coded_segments.document_type', 'memo')
      .select(
        'coded_segments.id',
        'coded_segments.code_name',
        'coded_segments.color',
        'coded_segments.document_id',
        'coded_segments.start_offset',
        'coded_segments.end_offset',
        'coded_segments.selected_text',
        'memos.title as source_title',
      )
      .select(db.raw("'memo' as source_type"));

    const fileSegments = await db('coded_segments')
      .join('project_files', 'coded_segments.document_id', 'project_files.id')
      .where('project_files.projectId', projectId)
      .where('coded_segments.document_type', 'file')
      .select(
        'coded_segments.id',
        'coded_segments.code_name',
        'coded_segments.color',
        'coded_segments.document_id',
        'coded_segments.start_offset',
        'coded_segments.end_offset',
        'coded_segments.selected_text',
        'project_files.fileName as source_title',
      )
      .select(db.raw("'file' as source_type"));

    const segments = [...transcriptionSegments, ...memoSegments, ...fileSegments];

    // Agréger par nom de code
    const aggregated: Record<string, { name: string; color: string; count: number; segments: any[] }> = {};
    segments.forEach((seg) => {
      if (!aggregated[seg.code_name]) {
        aggregated[seg.code_name] = { name: seg.code_name, color: seg.color, count: 0, segments: [] };
      }
      aggregated[seg.code_name].count++;
      aggregated[seg.code_name].segments.push(seg);
    });

    const codes = Object.values(aggregated).sort((a, b) => b.count - a.count);

    return res.json({ success: true, codes });
  } catch (error: any) {
    console.error('Erreur getProjectCodes:', error);
    return res.status(500).json({ error: error.message });
  }
};

// ✅ Export interopérable pour NVivo / MAXQDA (CSV)
export const exportCaqdasSegments = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const userId = (req as any).user?.id;
    if (!userId) return res.status(401).json({ error: 'Non authentifié' });

    const isMember = await db('project_members').where({ projectId, userId }).first();
    if (!isMember) return res.status(403).json({ error: 'Accès non autorisé' });

    const transcriptionSegments = await db('coded_segments')
      .join('transcriptions', 'coded_segments.document_id', 'transcriptions.id')
      .where('transcriptions.projectId', projectId)
      .where('coded_segments.document_type', 'transcription')
      .select(
        'coded_segments.code_name',
        'coded_segments.selected_text',
        'coded_segments.start_offset',
        'coded_segments.end_offset',
        'coded_segments.created_at',
        'transcriptions.title as source_title'
      )
      .select(db.raw("'transcription' as source_type"));

    const memoSegments = await db('coded_segments')
      .join('memos', 'coded_segments.document_id', 'memos.id')
      .where('memos.projectId', projectId)
      .where('coded_segments.document_type', 'memo')
      .select(
        'coded_segments.code_name',
        'coded_segments.selected_text',
        'coded_segments.start_offset',
        'coded_segments.end_offset',
        'coded_segments.created_at',
        'memos.title as source_title'
      )
      .select(db.raw("'memo' as source_type"));

    const fileSegments = await db('coded_segments')
      .join('project_files', 'coded_segments.document_id', 'project_files.id')
      .where('project_files.projectId', projectId)
      .where('coded_segments.document_type', 'file')
      .select(
        'coded_segments.code_name',
        'coded_segments.selected_text',
        'coded_segments.start_offset',
        'coded_segments.end_offset',
        'coded_segments.created_at',
        'project_files.fileName as source_title'
      )
      .select(db.raw("'file' as source_type"));

    const segments = [...transcriptionSegments, ...memoSegments, ...fileSegments];
    const escapeCsv = (value: unknown) =>
      `"${String(value ?? '').replace(/"/g, '""').replace(/\r/g, ' ').replace(/\n/g, ' ')}"`;
    const rows = [
      ['source_type', 'source_title', 'code', 'selected_text', 'start_offset', 'end_offset', 'created_at'],
      ...segments.map(segment => [
        escapeCsv(segment.source_type),
        escapeCsv(segment.source_title),
        escapeCsv(segment.code_name),
        escapeCsv(segment.selected_text),
        escapeCsv(segment.start_offset),
        escapeCsv(segment.end_offset),
        escapeCsv(segment.created_at),
      ]),
    ];
    const csv = rows.map(row => row.join(';')).join('\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="ebeno-caqdas-export.csv"');
    res.send(`\ufeff${csv}`);
  } catch (error: any) {
    console.error('Erreur export CAQDAS:', error);
    res.status(500).json({ error: error.message });
  }
};

// ✅ Comparer les codes utilisés entre les différentes sources/cas du projet
export const getInterCaseComparison = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const userId = (req as any).user?.id;
    if (!userId) return res.status(401).json({ error: 'Non authentifié' });

    const project = await db('projects').where({ id: projectId }).first();
    const isOwner = project?.userId === userId;
    const isMember = await db('project_members').where({ projectId, userId }).first();
    if (!isOwner && !isMember) return res.status(403).json({ error: 'Accès non autorisé' });

    const projectCases = await db('transcriptions')
      .where({ projectId })
      .select('id', 'title', 'createdAt');
    const caseMap = new Map<string, {
      id: string;
      title: string;
      createdAt: unknown;
      counts: Record<string, number>;
    }>(
      projectCases.map((sourceCase) => [
        sourceCase.id,
        {
          id: sourceCase.id,
          title: sourceCase.title || 'Source sans titre',
          createdAt: sourceCase.createdAt,
          counts: {},
        },
      ])
    );

    const codedCases = await db('coded_segments')
      .join('transcriptions', 'coded_segments.document_id', 'transcriptions.id')
      .where('transcriptions.projectId', projectId)
      .where('coded_segments.document_type', 'transcription')
      .select(
        'coded_segments.code_name',
        'coded_segments.document_id',
        'transcriptions.title as case_title',
        'transcriptions.createdAt as case_created_at'
      );

    const codeSet = new Set<string>();
    codedCases.forEach((row) => {
      codeSet.add(row.code_name);
      if (caseMap.has(row.document_id)) {
        const sourceCase = caseMap.get(row.document_id)!;
        sourceCase.counts[row.code_name] = (sourceCase.counts[row.code_name] || 0) + 1;
      }
    });

    const codes = Array.from(codeSet).sort((a, b) => a.localeCompare(b));
    const comparison = Array.from(caseMap.values()).sort((a, b) =>
      String(a.title).localeCompare(String(b.title))
    );

    return res.json({ success: true, codes, cases: comparison });
  } catch (error: any) {
    console.error('Erreur getInterCaseComparison:', error);
    return res.status(500).json({ error: error.message });
  }
};

export const exportInterCaseComparison = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const userId = (req as any).user?.id;
    if (!userId) return res.status(401).json({ error: 'Non authentifié' });

    const project = await db('projects').where({ id: projectId }).first();
    const isOwner = project?.userId === userId;
    const isMember = await db('project_members').where({ projectId, userId }).first();
    if (!isOwner && !isMember) return res.status(403).json({ error: 'Accès non autorisé' });

    const projectCases = await db('transcriptions')
      .where({ projectId })
      .select('id', 'title');
    const rows = await db('coded_segments')
      .join('transcriptions', 'coded_segments.document_id', 'transcriptions.id')
      .where('transcriptions.projectId', projectId)
      .where('coded_segments.document_type', 'transcription')
      .select(
        'coded_segments.code_name',
        'coded_segments.document_id',
        'coded_segments.selected_text',
        'coded_segments.start_offset',
        'coded_segments.end_offset',
        'transcriptions.title as case_title'
      );

    const codeNames = Array.from(new Set(rows.map(row => row.code_name))).sort((a, b) => a.localeCompare(b));
    const escapeCsv = (value: unknown) =>
      `"${String(value ?? '').replace(/"/g, '""').replace(/\r/g, ' ').replace(/\n/g, ' ')}"`;
    const csvRows: string[][] = [[
      'source_id',
      'source_title',
      ...codeNames,
      'code',
      'selected_text',
      'start_offset',
      'end_offset',
    ]];

    for (const sourceCase of projectCases) {
      const counts = new Map<string, number>();
      for (const row of rows.filter(row => row.document_id === sourceCase.id)) {
        counts.set(row.code_name, (counts.get(row.code_name) || 0) + 1);
      }
      csvRows.push([
        escapeCsv(sourceCase.id),
        escapeCsv(sourceCase.title),
        ...codeNames.map(code => escapeCsv(counts.get(code) || 0)),
        '', '', '', '',
      ]);
      for (const row of rows.filter(row => row.document_id === sourceCase.id)) {
        csvRows.push([
          escapeCsv(sourceCase.id),
          escapeCsv(sourceCase.title),
          ...codeNames.map(() => ''),
          escapeCsv(row.code_name),
          escapeCsv(row.selected_text),
          escapeCsv(row.start_offset),
          escapeCsv(row.end_offset),
        ]);
      }
    }

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="ebeno-inter-case-comparison.csv"');
    res.send(`\ufeff${csvRows.map(row => row.join(';')).join('\n')}`);
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

// ✅ Calculer la matrice de co-occurrence des codes d'un projet
export const getCooccurrenceMatrix = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const userId = (req as any).user?.id;

    if (!userId) return res.status(401).json({ error: 'Non authentifié' });

    const isMember = await db('project_members').where({ projectId, userId }).first();
    if (!isMember) return res.status(403).json({ error: 'Accès non autorisé' });

    // Récupérer les segments des transcriptions, mémos et fichiers du projet
    const transcriptionSegments = await db('coded_segments')
      .join('transcriptions', 'coded_segments.document_id', 'transcriptions.id')
      .where('transcriptions.projectId', projectId)
      .where('coded_segments.document_type', 'transcription')
      .select('coded_segments.code_name', 'coded_segments.document_id');

    const memoSegments = await db('coded_segments')
      .join('memos', 'coded_segments.document_id', 'memos.id')
      .where('memos.projectId', projectId)
      .where('coded_segments.document_type', 'memo')
      .select('coded_segments.code_name', 'coded_segments.document_id');

    const fileSegments = await db('coded_segments')
      .join('project_files', 'coded_segments.document_id', 'project_files.id')
      .where('project_files.projectId', projectId)
      .where('coded_segments.document_type', 'file')
      .select('coded_segments.code_name', 'coded_segments.document_id');

    const segments = [
      ...transcriptionSegments,
      ...memoSegments,
      ...fileSegments,
    ];

    // 1. Lister tous les codes uniques
    const codesSet = new Set<string>();
    segments.forEach(s => codesSet.add(s.code_name));
    const codes = Array.from(codesSet).sort();

    // 2. Construire un dictionnaire : pour chaque document, quels codes y sont présents ?
    const docCodes: Record<string, Set<string>> = {};
    segments.forEach(seg => {
      if (!docCodes[seg.document_id]) docCodes[seg.document_id] = new Set();
      docCodes[seg.document_id].add(seg.code_name);
    });

    // 3. Calculer la matrice
    const matrix: Record<string, Record<string, number>> = {};
    codes.forEach(codeA => {
      matrix[codeA] = {};
      codes.forEach(codeB => {
        matrix[codeA][codeB] = 0;
      });
    });

    Object.values(docCodes).forEach(codeSetInDoc => {
      codes.forEach(codeA => {
        if (!codeSetInDoc.has(codeA)) return;
        codes.forEach(codeB => {
          if (codeSetInDoc.has(codeB)) {
            matrix[codeA][codeB]++;
          }
        });
      });
    });

    return res.json({ success: true, codes, matrix });
  } catch (error: any) {
    console.error('Erreur getCooccurrenceMatrix:', error);
    return res.status(500).json({ error: error.message });
  }
};

// ✅ Récupérer les mémos d'un code
export const getCodeMemos = async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  try {
    const { projectId, codeName } = req.query;
    const userId = (req as any).user?.id;
    if (!userId) return res.status(401).json({ error: 'Non authentifié' });

    // ✅ Nettoyage du codeName (trim + lowercase pour éviter les mismatch de casse)
    const cleanCodeName = String(codeName || '').trim();
    const cleanProjectId = String(projectId || '').trim();

    // ✅ Requête SANS filtre sur code_name d'abord, pour voir tout ce qui existe
    const allMemos = await db('code_memos')
      .where({ project_id: cleanProjectId })
      .orderBy('created_at', 'desc');

    // ✅ Filtrage en JS (robuste aux espaces/casse)
    const memos = allMemos.filter(
      m => String(m.code_name).trim().toLowerCase() === cleanCodeName.toLowerCase()
    );

    return res.json({ success: true, memos });
  } catch (error: any) {
    console.error('Erreur getCodeMemos:', error);
    return res.status(500).json({ error: error.message });
  }
};

// ✅ Ajouter un mémo à un code
export const addCodeMemo = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { projectId, codeName, content } = req.body;

    if (!userId) return res.status(401).json({ error: 'Non authentifié' });
    if (!content || !content.trim()) return res.status(400).json({ error: 'Contenu requis' });
    if (!projectId) return res.status(400).json({ error: 'projectId requis' });
    if (!codeName) return res.status(400).json({ error: 'codeName requis' });

    const id = Date.now().toString();
    const cleanCodeName = String(codeName).trim();
    const cleanProjectId = String(projectId).trim();

    await db('code_memos').insert({
      id,
      project_id: cleanProjectId,
      code_name: cleanCodeName,
      user_id: userId,
      content: content.trim(),
    });

    return res.status(201).json({ success: true, id });
  } catch (error: any) {
    console.error('Erreur addCodeMemo:', error);
    return res.status(500).json({ error: error.message });
  }
};

// ✅ Supprimer un mémo
export const deleteCodeMemo = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.id;
    await db('code_memos').where({ id, user_id: userId }).delete();
    return res.json({ success: true });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

// ✅ Générer l'analyse thématique automatique
export const generateProjectThematicAnalysis = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const userId = (req as any).user?.id;

    if (!userId) return res.status(401).json({ error: 'Non authentifié' });

    // Vérifier l'accès
    const isMember = await db('project_members').where({ projectId, userId }).first();
    if (!isMember) return res.status(403).json({ error: 'Accès non autorisé' });

    // 1. Récupérer les codes du projet
    const segments = await db('coded_segments')
      .join('transcriptions', 'coded_segments.document_id', 'transcriptions.id')
      .where('transcriptions.projectId', projectId)
      .where('coded_segments.document_type', 'transcription')
      .select('coded_segments.code_name');

    const codesCount: Record<string, number> = {};
    segments.forEach((s) => {
      codesCount[s.code_name] = (codesCount[s.code_name] || 0) + 1;
    });

    if (Object.keys(codesCount).length < 2) {
      return res.status(400).json({ 
        error: 'Il faut au moins 2 codes pour générer une analyse thématique.' 
      });
    }

    // 2. Récupérer les notes analytiques de chaque code
    const memos = await db('code_memos').where({ project_id: projectId });

    const codesWithNotes = Object.entries(codesCount).map(([name, count]) => ({
      name,
      count,
      notes: memos.filter((m) => m.code_name === name).map((m) => m.content),
    }));

    // 3. Appeler DeepSeek
    console.log(`🤖 [thematic] Génération pour ${codesWithNotes.length} codes...`);
    const themes = await generateThematicAnalysis(codesWithNotes);

    return res.json({ success: true, themes });
  } catch (error: any) {
    console.error('Erreur generateProjectThematicAnalysis:', error);
    return res.status(500).json({ error: error.message });
  }
};

// ✅ Modifier un mémo
export const updateCodeMemo = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const userId = (req as any).user?.id;

    if (!userId) return res.status(401).json({ error: 'Non authentifié' });
    if (!content || !content.trim()) return res.status(400).json({ error: 'Contenu requis' });

    const updated = await db('code_memos')
      .where({ id, user_id: userId })
      .update({ content: content.trim() });

    if (updated === 0) return res.status(404).json({ error: 'Note non trouvée ou non autorisée' });

    return res.json({ success: true });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};
