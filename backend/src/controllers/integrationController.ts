import { Request, Response } from 'express';
//import { prisma } from '../lib/prisma';
import axios from 'axios';
import { db } from '../db/knex';

class IntegrationController {
  // Synchronisation avec Zotero
  async syncWithZotero(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      const { apiKey, libraryId, collectionId } = req.body;

      if (!userId) {
        return res.status(401).json({ success: false, message: 'Non authentifié' });
      }

      // Implémentation simplifiée - à adapter avec l'API Zotero
      return res.status(200).json({
        success: true,
        message: 'Synchronisation Zotero démarrée',
        data: { apiKey, libraryId, collectionId }
      });
    } catch (error: any) {
      console.error('Zotero sync error:', error);
      return res.status(500).json({
        success: false,
        message: 'Erreur lors de la synchronisation Zotero',
        error: error.message
      });
    }
  }

  // Recherche Google Scholar
  async searchGoogleScholar(req: Request, res: Response) {
    try {
      const query = String(req.body.query || '').trim();
      const maxResults = Math.min(Math.max(Number(req.body.maxResults || 10), 1), 20);
      if (!query) return res.status(400).json({ success: false, message: 'Requête requise' });

      const params = new URLSearchParams({
        q: query,
        hl: 'fr',
        as_sdt: '0,5',
      });
      const response = await fetch(`https://scholar.google.com/scholar?${params.toString()}`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; EbenoResearch/2.5)',
          Accept: 'text/html',
        },
      });
      if (!response.ok) {
        throw new Error(`Google Scholar HTTP ${response.status}`);
      }
      const html = await response.text();
      const results: any[] = [];
      const blocks = html.match(/<div class="gs_r gs_or gs_scl">[\s\S]*?<div class="gs_fl[^"]*">[\s\S]*?<\/div>\s*<\/div>/gi) || [];
      for (const block of blocks.slice(0, maxResults)) {
        const titleMatch = block.match(/<h3 class="gs_rt[^"]*">[\s\S]*?<a[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/i);
        const authorsMatch = block.match(/<div class="gs_a">([\s\S]*?)<\/div>/i);
        const snippetMatch = block.match(/<div class="gs_rs">([\s\S]*?)<\/div>/i);
        const yearMatch = (authorsMatch?.[1] || '').match(/\b(18|19|20|21)\d{2}\b/);
        const stripTags = (value: string) => value.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
        if (!titleMatch) continue;
        const title = stripTags(titleMatch[2]);
        const url = titleMatch[1].replace(/&amp;/g, '&');
        const authorsText = authorsMatch ? stripTags(authorsMatch[1]) : '';
        results.push({
          title,
          url,
          authors: authorsText ? authorsText.split(' - ')[0].split(',').map((value: string) => value.trim()).filter(Boolean) : [],
          year: yearMatch ? Number(yearMatch[0]) : null,
          snippet: snippetMatch ? stripTags(snippetMatch[1]) : '',
        });
      }

      return res.status(200).json({
        success: true,
        data: results,
        warning: 'Résultats issus de la page publique Google Scholar. Vérifiez les références avant import.',
      });
    } catch (error: any) {
      console.error('Google Scholar search error:', error);
      return res.status(500).json({
        success: false,
        message: 'Erreur lors de la recherche Google Scholar',
        error: error.message
      });
    }
  }

  // Import depuis Google Scholar
  async importFromGoogleScholar(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      const { references, projectId } = req.body;

      if (!userId) {
        return res.status(401).json({ success: false, message: 'Non authentifié' });
      }
      if (!projectId) {
        return res.status(400).json({ success: false, message: 'Projet requis' });
      }
      const member = await db('project_members').where({ projectId, userId }).first();
      if (!member) return res.status(403).json({ success: false, message: 'Accès non autorisé' });

      const existing = await db('project_references').where({ project_id: projectId });
      const titles = new Set(existing.map(row => String(row.title).trim().toLowerCase()).filter(Boolean));
      const rows: any[] = [];
      for (const reference of Array.isArray(references) ? references : []) {
        const title = String(reference.title || '').trim();
        if (!title || titles.has(title.toLowerCase())) continue;
        const authors = Array.isArray(reference.authors) ? reference.authors.map(String).filter(Boolean) : [];
        rows.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
          project_id: projectId,
          user_id: userId,
          title,
          authors: JSON.stringify(authors.length ? authors : ['Auteur inconnu']),
          year: reference.year ? Number(reference.year) : null,
          reference_type: 'ARTICLE',
          journal: reference.journal || null,
          publisher: null,
          volume: null,
          issue: null,
          pages: null,
          abstract: reference.snippet || null,
          doi: null,
          isbn: null,
          url: reference.url || null,
          citation_key: reference.scholarId || null,
        });
        titles.add(title.toLowerCase());
      }
      if (rows.length) await db('project_references').insert(rows);
      return res.status(200).json({
        success: true,
        message: `${rows.length} référence(s) importée(s)`,
        data: rows
      });
    } catch (error: any) {
      console.error('Google Scholar import error:', error);
      return res.status(500).json({
        success: false,
        message: 'Erreur lors de l\'import depuis Google Scholar',
        error: error.message
      });
    }
  }

  // Profil ORCID
  async getOrcidProfile(req: Request, res: Response) {
    try {
      const orcidId = String(req.params.orcidId || req.query.orcidId || '').trim();

      if (!orcidId) {
        return res.status(400).json({
          success: false,
          message: 'ID ORCID requis'
        });
      }

      if (!/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/i.test(orcidId)) {
        return res.status(400).json({ success: false, message: 'Format ORCID invalide' });
      }
      const response = await fetch(`https://pub.orcid.org/v3.0/${orcidId}/record`, {
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) throw new Error(`ORCID HTTP ${response.status}`);
      const record = await response.json() as any;
      const person = record.person || {};
      const names = person.name || {};
      const given = names['given-names']?.value || '';
      const family = names['family-name']?.value || '';
      const works = record.activitiesSummary?.works?.group || [];
      const workTitles = works.map((group: any) => {
        const work = group['work-summary']?.[0]?.title?.title?.value;
        return work ? String(work) : null;
      }).filter(Boolean).slice(0, 50);
      return res.status(200).json({
        success: true,
        data: {
          orcidId,
          name: [given, family].filter(Boolean).join(' ') || null,
          works: workTitles,
        },
      });
    } catch (error: any) {
      console.error('ORCID profile error:', error);
      return res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération du profil ORCID',
        error: error.message
      });
    }
  }

  // Lier compte ORCID
  async linkOrcidAccount(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      const { orcidId } = req.body;

      if (!userId) {
        return res.status(401).json({ success: false, message: 'Non authentifié' });
      }

      if (!/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/i.test(String(orcidId || ''))) {
        return res.status(400).json({ success: false, message: 'Format ORCID invalide' });
      }
      await db('users').where({ id: userId }).update({ orcidId: String(orcidId).toUpperCase() });
      return res.status(200).json({
        success: true,
        message: 'Compte ORCID lié avec succès',
        data: { orcidId: String(orcidId).toUpperCase() }
      });
    } catch (error: any) {
      console.error('ORCID link error:', error);
      return res.status(500).json({
        success: false,
        message: 'Erreur lors de la liaison du compte ORCID',
        error: error.message
      });
    }
  }

  // Configurations d'intégration
  async getIntegrationConfigs(req: Request, res: Response) {
    try {
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({ success: false, message: 'Non authentifié' });
      }

      // Placeholder: no integration fields in User model

      return res.status(200).json({
        success: true,
        data: {
          zotero: { enabled: false },
          googleScholar: { enabled: true },
          orcid: { enabled: false, orcidId: null },
          settings: {}
        }
      });
    } catch (error: any) {
      console.error('Integration configs error:', error);
      return res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération des configurations',
        error: error.message
      });
    }
  }
}

export const integrationController = new IntegrationController();
export default integrationController;
