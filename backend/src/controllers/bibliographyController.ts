import { Request, Response } from 'express';
import { db } from '../db/knex';
import { chatWithOllama, isOllamaConfigured } from '../services/ollamaService';

const parseAuthors = (value: unknown): string[] => {
  if (Array.isArray(value)) return value.map(String).map(v => v.trim()).filter(Boolean);
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed.map(String).map(v => v.trim()).filter(Boolean);
      }
    } catch {
      // Les anciennes valeurs peuvent être stockées comme texte simple.
    }
    return value.split(/\n|;/).map(v => v.trim()).filter(Boolean);
  }
  return [];
};

const canAccessProject = async (projectId: string, userId: string) =>
  !!await db('project_members').where({ projectId, userId }).first();

const mapReference = (row: any) => ({
  ...row,
  authors: parseAuthors(row.authors),
});

export const listReferences = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { projectId } = req.params;
    if (!await canAccessProject(projectId, userId)) return res.status(403).json({ error: 'Accès non autorisé' });

    const rows = await db('project_references')
      .where({ project_id: projectId })
      .orderBy('authors', 'asc')
      .orderBy('year', 'desc');

    res.json({ success: true, references: rows.map(mapReference) });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const createReference = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { projectId } = req.params;
    if (!await canAccessProject(projectId, userId)) return res.status(403).json({ error: 'Accès non autorisé' });

    const authors = parseAuthors(req.body.authors);
    const title = String(req.body.title || '').trim();
    if (!title || authors.length === 0) {
      return res.status(400).json({ error: 'Le titre et au moins un auteur sont requis' });
    }

    const year = req.body.year ? Number(req.body.year) : null;
    if (year !== null && (!Number.isInteger(year) || year < 1000 || year > 2100)) {
      return res.status(400).json({ error: 'Année invalide' });
    }

    const reference = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
      project_id: projectId,
      user_id: userId,
      title,
      authors: JSON.stringify(authors),
      year,
      reference_type: String(req.body.referenceType || 'ARTICLE').toUpperCase(),
      journal: req.body.journal?.trim() || null,
      publisher: req.body.publisher?.trim() || null,
      volume: req.body.volume?.trim() || null,
      issue: req.body.issue?.trim() || null,
      pages: req.body.pages?.trim() || null,
      abstract: req.body.abstract?.trim() || null,
      doi: req.body.doi?.trim() || null,
      isbn: req.body.isbn?.trim() || null,
      url: req.body.url?.trim() || null,
      citation_key: req.body.citationKey?.trim() || null,
    };

    await db('project_references').insert(reference);
    res.status(201).json({ success: true, reference: mapReference(reference) });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const updateReference = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const reference = await db('project_references').where({ id: req.params.referenceId, user_id: userId }).first();
    if (!reference) return res.status(404).json({ error: 'Référence non trouvée' });

    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (req.body.title !== undefined) updates.title = String(req.body.title).trim();
    if (req.body.authors !== undefined) updates.authors = JSON.stringify(parseAuthors(req.body.authors));
    if (req.body.year !== undefined) updates.year = req.body.year ? Number(req.body.year) : null;
    for (const key of ['journal', 'publisher', 'volume', 'issue', 'pages', 'abstract', 'doi', 'isbn', 'url', 'citationKey']) {
      if (req.body[key] !== undefined) updates[key === 'citationKey' ? 'citation_key' : key] = req.body[key]?.trim() || null;
    }
    if (req.body.referenceType !== undefined) updates.reference_type = String(req.body.referenceType).toUpperCase();

    await db('project_references').where({ id: reference.id }).update(updates);
    const updated = await db('project_references').where({ id: reference.id }).first();
    res.json({ success: true, reference: mapReference(updated) });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteReference = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const deleted = await db('project_references').where({ id: req.params.referenceId, user_id: userId }).delete();
    if (!deleted) return res.status(404).json({ error: 'Référence non trouvée' });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

const parseBibTeX = (content: string): any[] => {
  const entries: any[] = [];
  const matches = content.matchAll(/@([a-zA-Z]+)\s*\{([^,]+),([\s\S]*?)\n\s*\}/gi);
  for (const match of matches) {
    const type = match[1].toLowerCase();
    const fields: Record<string, string> = {};
    const body = match[3];
    for (const fieldMatch of body.matchAll(/(?:^|\n)\s*([a-zA-Z]+)\s*=\s*(?:\{([\s\S]*?)\}|"([^"]*)"|([^,\n]*))/g)) {
      fields[fieldMatch[1].toLowerCase()] = (fieldMatch[2] ?? fieldMatch[3] ?? fieldMatch[4] ?? '').trim();
    }
    const authors = String(fields.author || '')
      .split(/\s+and\s+/i)
      .map(author => {
        const parts = author.split(',').map(part => part.trim());
        return parts.length === 2 ? `${parts[1]} ${parts[0]}` : author.trim();
      })
      .filter(Boolean);

    entries.push({
      title: fields.title,
      authors,
      year: fields.year ? Number(fields.year) : null,
      referenceType: type === 'article' ? 'ARTICLE' : type === 'book' ? 'BOOK' : type === 'incollection' ? 'CHAPTER' : type.includes('thesis') ? 'THESIS' : type === 'inproceedings' || type === 'conference' ? 'CONFERENCE' : type === 'techreport' ? 'REPORT' : type === 'online' || type === 'webpage' ? 'WEBPAGE' : 'OTHER',
      journal: fields.journal || fields.booktitle,
      publisher: fields.publisher,
      volume: fields.volume,
      issue: fields.number,
      pages: fields.pages,
      abstract: fields.abstract,
      doi: fields.doi,
      isbn: fields.isbn,
      url: fields.url,
      citationKey: match[2].trim(),
    });
  }
  return entries;
};

const parseRIS = (content: string): any[] => {
  const entries: any[] = [];
  let current: Record<string, string[]> | null = null;
  const lines = content.split(/\r?\n/);
  const flush = () => {
    if (!current) return;
    const first = (key: string) => (current![key] || []).join(', ');
    entries.push({
      title: first('TI') || first('T1'),
      authors: [...(current!.AU || current!.A1 || [])],
      year: first('PY') ? Number(String(first('PY')).slice(0, 4)) : null,
      referenceType: first('TY') === 'JOUR' ? 'ARTICLE' : first('TY') === 'BOOK' ? 'BOOK' : first('TY') === 'CHAP' ? 'CHAPTER' : first('TY') === 'THES' ? 'THESIS' : first('TY') === 'RPRT' ? 'REPORT' : 'OTHER',
      journal: first('JO') || first('T2'),
      publisher: first('PB'),
      volume: first('VL'),
      issue: first('IS'),
      pages: first('SP'),
      doi: first('DO'),
      url: first('UR'),
    });
  };

  for (const line of lines) {
    if (line.startsWith('TY  -')) {
      flush();
      current = { TY: [line.slice(6).trim()] };
    } else if (line.startsWith('ER  -')) {
      flush();
      current = null;
    } else if (current) {
      const match = line.match(/^([A-Z][A-Z0-9])\s+-\s*(.*)$/);
      if (match) {
        current[match[1]] = [...(current[match[1]] || []), match[2].trim()];
      }
    }
  }
  flush();
  return entries;
};

export const importReferences = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { projectId } = req.params;
    if (!await canAccessProject(projectId, userId)) return res.status(403).json({ error: 'Accès non autorisé' });

    const content = String(req.body.content || '');
    const format = String(req.body.format || '').toUpperCase();
    if (!content.trim()) return res.status(400).json({ error: 'Contenu à importer requis' });

    const entries = format === 'RIS'
      ? parseRIS(content)
      : parseBibTeX(content);
    const validEntries = entries.filter(entry => entry.title && entry.authors?.length);
    if (!validEntries.length) return res.status(400).json({ error: 'Aucune référence valide trouvée' });

    const rows = validEntries.map(entry => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
      project_id: projectId,
      user_id: userId,
      title: entry.title,
      authors: JSON.stringify(entry.authors),
      year: entry.year,
      reference_type: entry.referenceType,
      journal: entry.journal || null,
      publisher: entry.publisher || null,
      volume: entry.volume || null,
      issue: entry.issue || null,
      pages: entry.pages || null,
      abstract: entry.abstract || null,
      doi: entry.doi || null,
      isbn: entry.isbn || null,
      url: entry.url || null,
      citation_key: entry.citationKey || null,
    }));

    await db('project_references').insert(rows);
    res.status(201).json({ success: true, imported: rows.length });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const exportReferences = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { projectId } = req.params;
    if (!await canAccessProject(projectId, userId)) return res.status(403).json({ error: 'Accès non autorisé' });
    const rows = await db('project_references').where({ project_id: projectId }).orderBy('authors', 'asc');

    if (String(req.query.format || '').toLowerCase() === 'bibtex') {
      const bibtex = rows.map(row => {
        const key = row.citation_key || `reference${row.id.replace(/[^a-zA-Z0-9]/g, '').slice(-8)}`;
        const type = row.reference_type === 'BOOK' ? 'book' : row.reference_type === 'CHAPTER' ? 'incollection' : row.reference_type === 'THESIS' ? 'phdthesis' : row.reference_type === 'CONFERENCE' ? 'inproceedings' : row.reference_type === 'REPORT' ? 'techreport' : row.reference_type === 'WEBPAGE' ? 'online' : 'article';
        const fields = [
          `  author = {${parseAuthors(row.authors).join(' and ')}}`,
          `  title = {${row.title}}`,
          row.year ? `  year = {${row.year}}` : null,
          row.journal ? `  journal = {${row.journal}}` : null,
          row.publisher ? `  publisher = {${row.publisher}}` : null,
          row.volume ? `  volume = {${row.volume}}` : null,
          row.issue ? `  number = {${row.issue}}` : null,
          row.pages ? `  pages = {${row.pages}}` : null,
          row.doi ? `  doi = {${row.doi}}` : null,
          row.url ? `  url = {${row.url}}` : null,
        ].filter(Boolean).join(',\n');
        return `@${type}{${key},\n${fields}\n}`;
      }).join('\n\n');
      res.setHeader('Content-Type', 'application/x-bibtex; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="bibliographie.bib"');
      return res.send(bibtex);
    }

    const format = String(req.query.format || '').toLowerCase();
    if (['apa', 'chicago', 'mla'].includes(format)) {
      const sortedRows = [...rows].sort((a, b) =>
        parseAuthors(a.authors)[0]?.localeCompare(parseAuthors(b.authors)[0] || '') || 0
      );

      const apaAuthor = (authors: string[]) => {
        if (!authors.length) return 'Auteur inconnu';
        const surnameInitial = (name: string) => {
          const parts = name.trim().split(/\s+/);
          if (parts.length === 1) return parts[0];
          return `${parts.at(-1)}, ${parts.slice(0, -1).map(part => `${part[0]}.`).join(' ')}`;
        };
        if (authors.length === 1) return surnameInitial(authors[0]);
        if (authors.length === 2) return `${surnameInitial(authors[0])}, & ${surnameInitial(authors[1])}`;
        return `${authors.slice(0, -1).map(surnameInitial).join(', ')}, & ${surnameInitial(authors.at(-1)!)} `;
      };

      const lines = sortedRows.map(row => {
        const authors = parseAuthors(row.authors);
        const year = row.year || 's. d.';
        const doi = row.doi ? ` https://doi.org/${row.doi}` : '';
        const url = row.url ? ` ${row.url}` : '';

        if (format === 'apa') {
          const container = row.journal ? ` <i>${row.journal}</i>` : row.publisher ? ` ${row.publisher}` : '';
          const volume = row.volume ? `, <i>${row.volume}</i>` : '';
          const issue = row.issue ? `(${row.issue})` : '';
          const pages = row.pages ? `, ${row.pages}` : '';
          return `${apaAuthor(authors)} (${year}). ${row.title}.${container}${volume}${issue}${pages}.${doi || url}`;
        }

        if (format === 'chicago') {
          const authorText = authors.join(', ');
          const publisher = row.publisher ? `. ${row.publisher}` : '';
          const journal = row.journal ? `. <i>${row.journal}</i>` : '';
          const details = row.volume ? ` ${row.volume}` : '';
          return `${authorText}. "${row.title}."${journal}${details}${row.issue ? `, no. ${row.issue}` : ''}${row.year ? ` (${row.year})` : ''}${publisher}${row.pages ? `: ${row.pages}` : ''}.${doi || url}`;
        }

        const mlaAuthor = authors.length === 1
          ? (() => {
              const parts = authors[0].trim().split(/\s+/);
              return parts.length > 1 ? `${parts.at(-1)}, ${parts.slice(0, -1).join(' ')}` : authors[0];
            })()
          : authors.join(', ');
        const container = row.journal ? `<i>${row.journal}</i>` : row.publisher ? row.publisher : '';
        return `${mlaAuthor}. "${row.title}." ${container}${row.volume ? `, vol. ${row.volume}` : ''}${row.issue ? `, no. ${row.issue}` : ''}${row.year ? `, ${row.year}` : ''}${row.pages ? `, pp. ${row.pages}` : ''}.${doi || url}`;
      });

      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="bibliographie-${format}.html"`);
      return res.send(`<!doctype html><html><head><meta charset="utf-8"><title>Bibliographie ${format.toUpperCase()}</title></head><body><ol>${lines.map(line => `<li>${line}</li>`).join('')}</ol></body></html>`);
    }

    const lines = rows.map(row => {
      const authors = parseAuthors(row.authors).join(', ');
      const journal = row.journal ? `. ${row.journal}` : '';
      const volume = row.volume ? `, ${row.volume}` : '';
      const issue = row.issue ? `(${row.issue})` : '';
      const pages = row.pages ? `, ${row.pages}` : '';
      const doi = row.doi ? `. https://doi.org/${row.doi}` : '';
      return `${authors} (${row.year || 's.d.'}). ${row.title}${journal}${volume}${issue}${pages}${doi}.`;
    });

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="bibliographie.txt"');
    res.send(lines.join('\n\n'));
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const suggestReadings = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { projectId } = req.params;
    if (!await canAccessProject(projectId, userId)) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    const project = await db('projects').where({ id: projectId }).first();
    const references = await db('project_references')
      .where({ project_id: projectId })
      .orderBy('year', 'desc')
      .limit(30);
    const codeRows = await db('coded_segments')
      .join('transcriptions', 'coded_segments.document_id', 'transcriptions.id')
      .where('transcriptions.projectId', projectId)
      .where('coded_segments.document_type', 'transcription')
      .select('coded_segments.code_name')
      .distinct();

    const prompt = `Tu es un assistant bibliographique pour une recherche en sciences humaines et sociales.
Propose des pistes de lecture pertinentes, vérifiables et clairement distinguées des références déjà présentes.
Ne présente jamais une référence fictive. Si tu n'es pas certain d'une référence, indique "à vérifier" et propose plutôt des noms d'auteurs, concepts ou revues pertinents.

Projet: ${project?.title || 'Sans titre'}
Description: ${project?.description || 'Aucune description'}
Codes analytiques: ${codeRows.map((row: any) => row.code_name).filter(Boolean).join(', ') || 'Aucun code'}
Références déjà enregistrées:
${references.map(row => `- ${parseAuthors(row.authors).join(', ')} (${row.year || 's.d.'}). ${row.title}`).join('\n') || '- Aucune référence'}

Réponds uniquement avec un objet JSON valide:
{
  "suggestions": [
    {
      "title": "Titre ou thème de lecture",
      "authors": ["Auteur ou chercheur à rechercher"],
      "reason": "Pourquoi cette piste est pertinente",
      "search_terms": ["termes de recherche"],
      "status": "known" | "verify"
    }
  ],
  "search_queries": ["requête bibliographique"]
}

Contraintes: 5 suggestions maximum, aucune fabrication de DOI, URL ou bibliographie complète.`;

    let content = '';
    let provider: 'ollama' | 'deepseek' = 'ollama';

    if (isOllamaConfigured()) {
      try {
        content = await chatWithOllama(
          [{ role: 'user', content: prompt }],
          { jsonMode: true, temperature: 0.2 },
        );
      } catch {
        content = '';
      }
    }

    if (!content) {
      const apiKey = process.env.DEEPSEEK_API_KEY || '';
      if (!apiKey) {
        return res.status(503).json({ error: 'Aucun fournisseur IA configuré pour les suggestions de lecture.' });
      }
      provider = 'deepseek';
      const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.2,
          response_format: { type: 'json_object' },
        }),
      });
      if (!response.ok) {
        throw new Error(`Suggestions IA indisponibles (HTTP ${response.status})`);
      }
      const data = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
      content = data.choices?.[0]?.message?.content || '';
    }

    const cleaned = content.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '');
    const parsed = JSON.parse(cleaned);
    res.json({
      success: true,
      provider,
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
      search_queries: Array.isArray(parsed.search_queries) ? parsed.search_queries : [],
    });
  } catch (error: any) {
    console.error('Erreur suggestions bibliographiques:', error);
    res.status(502).json({ error: error.message || 'Impossible de suggérer des lectures.' });
  }
};

export const syncZotero = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { projectId } = req.params;
    if (!await canAccessProject(projectId, userId)) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    const libraryId = String(req.body.libraryId || '').trim();
    const apiKey = String(req.body.apiKey || '').trim();
    const libraryType = req.body.libraryType === 'group' ? 'group' : 'user';
    if (!libraryId || !apiKey) {
      return res.status(400).json({ error: 'Identifiant de bibliothèque et clé API Zotero requis' });
    }

    const url = new URL(`https://api.zotero.org/${libraryType}s/${encodeURIComponent(libraryId)}/items`);
    url.searchParams.set('format', 'json');
    url.searchParams.set('limit', '100');
    url.searchParams.set('include', 'data');

    const response = await fetch(url, {
      headers: {
        'Zotero-API-Key': apiKey,
        'Zotero-API-Version': '3',
      },
    });
    if (!response.ok) {
      const detail = await response.text();
      throw new Error(`Zotero API ${response.status}: ${detail.slice(0, 200)}`);
    }

    const items = await response.json() as Array<any>;
    const existing = await db('project_references').where({ project_id: projectId });
    const existingTitles = new Set(
      existing.map(row => String(row.title || '').trim().toLowerCase()).filter(Boolean)
    );
    const existingDois = new Set(
      existing.map(row => String(row.doi || '').trim().toLowerCase()).filter(Boolean)
    );

    const rows: any[] = [];
    for (const item of items) {
      const data = item.data || item;
      if (!data.title || ['note', 'attachment'].includes(data.itemType)) continue;
      const title = String(data.title).trim();
      const doi = String(data.DOI || '').trim();
      if (existingTitles.has(title.toLowerCase()) || (doi && existingDois.has(doi.toLowerCase()))) continue;

      const creators = Array.isArray(data.creators)
        ? data.creators
            .filter((creator: any) => creator.creatorType === 'author' || creator.creatorType === 'editor')
            .map((creator: any) => [creator.lastName, creator.firstName].filter(Boolean).join(', '))
            .filter(Boolean)
        : [];
      const year = data.date ? Number(String(data.date).match(/\b(18|19|20|21)\d{2}\b/)?.[0]) || null : null;
      const referenceType =
        data.itemType === 'book' ? 'BOOK'
          : data.itemType === 'bookSection' ? 'CHAPTER'
            : data.itemType === 'thesis' ? 'THESIS'
              : data.itemType === 'conferencePaper' ? 'CONFERENCE'
                : data.itemType === 'report' ? 'REPORT'
                  : data.itemType === 'webpage' ? 'WEBPAGE'
                    : 'ARTICLE';

      const row = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
        project_id: projectId,
        user_id: userId,
        title,
        authors: JSON.stringify(creators.length ? creators : ['Auteur inconnu']),
        year,
        reference_type: referenceType,
        journal: data.publicationTitle || data.bookTitle || null,
        publisher: data.publisher || null,
        volume: data.volume || null,
        issue: data.issue || null,
        pages: data.pages || null,
        abstract: data.abstractNote || null,
        doi: doi || null,
        isbn: data.ISBN || null,
        url: data.url || null,
        citation_key: data.citationKey || data.key || null,
      };
      rows.push(row);
      existingTitles.add(title.toLowerCase());
      if (doi) existingDois.add(doi.toLowerCase());
    }

    if (rows.length) await db('project_references').insert(rows);
    res.json({ success: true, imported: rows.length, total_seen: items.length });
  } catch (error: any) {
    console.error('Erreur synchronisation Zotero:', error);
    res.status(502).json({ error: error.message || 'Synchronisation Zotero impossible.' });
  }
};
