import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

interface Reference {
  id: string;
  title: string;
  authors: string[] | string;
  year?: number;
  reference_type: string;
  journal?: string;
  publisher?: string;
  doi?: string;
  url?: string;
}

interface Props {
  projectId: string;
}

interface ReadingSuggestion {
  title: string;
  authors: string[];
  reason: string;
  search_terms: string[];
  status: 'known' | 'verify';
}

export const BibliographyPanel: React.FC<Props> = ({ projectId }) => {
  const [references, setReferences] = useState<Reference[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '',
    authors: '',
    year: '',
    referenceType: 'ARTICLE',
    journal: '',
    publisher: '',
    doi: '',
    url: '',
  });
  const [suggestions, setSuggestions] = useState<ReadingSuggestion[]>([]);
  const [searchQueries, setSearchQueries] = useState<string[]>([]);
  const [provider, setProvider] = useState('');
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [zoteroLibraryId, setZoteroLibraryId] = useState('');
  const [zoteroApiKey, setZoteroApiKey] = useState('');
  const [zoteroLibraryType, setZoteroLibraryType] = useState<'user' | 'group'>('user');
  const [zoteroLoading, setZoteroLoading] = useState(false);
  const [scholarQuery, setScholarQuery] = useState('');
  const [scholarResults, setScholarResults] = useState<Array<{ title: string; authors: string[]; year?: number; url?: string; snippet?: string }>>([]);
  const [scholarLoading, setScholarLoading] = useState(false);
  const [orcidId, setOrcidId] = useState('');
  const [orcidProfile, setOrcidProfile] = useState<{ orcidId: string; name?: string; works: string[] } | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/bibliography/project/${projectId}`);
      setReferences(res.data.references || []);
      setError('');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Impossible de charger la bibliographie.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [projectId]);

  const createReference = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    try {
      await api.post(`/bibliography/project/${projectId}`, {
        ...form,
        authors: form.authors.split('\n').map(value => value.trim()).filter(Boolean),
        year: form.year ? Number(form.year) : undefined,
      });
      setForm({ title: '', authors: '', year: '', referenceType: 'ARTICLE', journal: '', publisher: '', doi: '', url: '' });
      await load();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Impossible d’ajouter la référence.');
    }
  };

  const removeReference = async (id: string) => {
    if (!window.confirm('Supprimer cette référence ?')) return;
    try {
      await api.delete(`/bibliography/${id}`);
      await load();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Impossible de supprimer la référence.');
    }
  };

  const exportText = async () => {
    const res = await api.get(`/bibliography/project/${projectId}/export`, { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'bibliographie.txt';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const exportBibTeX = async () => {
    const res = await api.get(`/bibliography/project/${projectId}/export?format=bibtex`, { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'bibliographie.bib';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const exportCitationStyle = async (format: 'apa' | 'chicago' | 'mla') => {
    const res = await api.get(`/bibliography/project/${projectId}/export?format=${format}`, { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `bibliographie-${format}.html`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const importFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const content = await file.text();
      const format = file.name.toLowerCase().endsWith('.ris') ? 'RIS' : 'BIBTEX';
      const res = await api.post(`/bibliography/project/${projectId}/import`, { content, format });
      await load();
      setError(`${res.data.imported} référence(s) importée(s).`);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Impossible d’importer le fichier.');
    } finally {
      event.target.value = '';
    }
  };

  const suggestReadings = async () => {
    setSuggestionsLoading(true);
    setError('');
    try {
      const res = await api.post(`/bibliography/project/${projectId}/suggestions`);
      setSuggestions(res.data.suggestions || []);
      setSearchQueries(res.data.search_queries || []);
      setProvider(res.data.provider || '');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Impossible de suggérer des lectures.');
    } finally {
      setSuggestionsLoading(false);
    }
  };

  const syncZotero = async () => {
    setZoteroLoading(true);
    setError('');
    try {
      const res = await api.post(`/bibliography/project/${projectId}/zotero`, {
        libraryId: zoteroLibraryId,
        apiKey: zoteroApiKey,
        libraryType: zoteroLibraryType,
      });
      setZoteroApiKey('');
      await load();
      setError(`${res.data.imported} nouvelle(s) référence(s) synchronisée(s) depuis Zotero.`);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Synchronisation Zotero impossible.');
    } finally {
      setZoteroLoading(false);
    }
  };

  const searchScholar = async () => {
    if (!scholarQuery.trim()) return;
    setScholarLoading(true);
    setError('');
    try {
      const res = await api.post('/integrations/google-scholar/search', {
        query: scholarQuery,
        maxResults: 10,
      });
      setScholarResults(res.data.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Recherche Google Scholar impossible.');
    } finally {
      setScholarLoading(false);
    }
  };

  const importScholarResults = async () => {
    if (!scholarResults.length) return;
    setError('');
    try {
      const res = await api.post('/integrations/google-scholar/import', {
        projectId,
        references: scholarResults,
      });
      await load();
      setError(`${res.data.data?.length || 0} référence(s) importée(s) depuis les résultats.`);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Import impossible.');
    }
  };

  const lookupOrcid = async () => {
    setError('');
    try {
      const res = await api.get(`/integrations/orcid/${encodeURIComponent(orcidId.trim())}`);
      setOrcidProfile(res.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Profil ORCID introuvable.');
    }
  };

  const linkOrcid = async () => {
    setError('');
    try {
      await api.post('/integrations/orcid/link', { orcidId: orcidId.trim() });
      await lookupOrcid();
      setError('Compte ORCID lié avec succès.');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Liaison ORCID impossible.');
    }
  };

  return (
    <div style={{ display: 'grid', gap: '16px' }}>
      <form onSubmit={createReference} style={{ display: 'grid', gap: '10px', padding: '16px', background: '#f9fafb', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
        <h3 style={{ margin: 0 }}>Ajouter une référence</h3>
        {error && <div style={{ color: '#b91c1c', fontSize: '13px' }}>{error}</div>}
        <input required placeholder="Titre *" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} style={{ padding: '10px', borderRadius: '6px', border: '1px solid #d1d5db' }} />
        <textarea required rows={3} placeholder="Auteur(s), un nom par ligne *" value={form.authors} onChange={e => setForm({ ...form, authors: e.target.value })} style={{ padding: '10px', borderRadius: '6px', border: '1px solid #d1d5db' }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '8px' }}>
          <input type="number" min="1000" max="2100" placeholder="Année" value={form.year} onChange={e => setForm({ ...form, year: e.target.value })} style={{ padding: '10px', borderRadius: '6px', border: '1px solid #d1d5db' }} />
          <select value={form.referenceType} onChange={e => setForm({ ...form, referenceType: e.target.value })} style={{ padding: '10px', borderRadius: '6px', border: '1px solid #d1d5db' }}>
            <option value="ARTICLE">Article</option>
            <option value="BOOK">Livre</option>
            <option value="CHAPTER">Chapitre</option>
            <option value="THESIS">Thèse</option>
            <option value="CONFERENCE">Conférence</option>
            <option value="REPORT">Rapport</option>
            <option value="WEBPAGE">Page web</option>
            <option value="OTHER">Autre</option>
          </select>
          <input placeholder="Revue / ouvrage" value={form.journal} onChange={e => setForm({ ...form, journal: e.target.value })} style={{ padding: '10px', borderRadius: '6px', border: '1px solid #d1d5db' }} />
          <input placeholder="Éditeur" value={form.publisher} onChange={e => setForm({ ...form, publisher: e.target.value })} style={{ padding: '10px', borderRadius: '6px', border: '1px solid #d1d5db' }} />
          <input placeholder="DOI" value={form.doi} onChange={e => setForm({ ...form, doi: e.target.value })} style={{ padding: '10px', borderRadius: '6px', border: '1px solid #d1d5db' }} />
          <input type="url" placeholder="URL" value={form.url} onChange={e => setForm({ ...form, url: e.target.value })} style={{ padding: '10px', borderRadius: '6px', border: '1px solid #d1d5db' }} />
        </div>
        <button type="submit" style={{ justifySelf: 'start', padding: '10px 16px', border: 'none', borderRadius: '6px', background: '#2563eb', color: 'white', fontWeight: 700 }}>Ajouter</button>
      </form>

      <section style={{ padding: '16px', border: '1px solid #e5e7eb', borderRadius: '8px', background: 'white' }}>
        <h3 style={{ margin: '0 0 8px' }}>Google Scholar / ORCID</h3>
        <div style={{ display: 'grid', gap: '10px' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <input placeholder="Recherche Google Scholar" value={scholarQuery} onChange={e => setScholarQuery(e.target.value)} style={{ flex: 1, minWidth: '220px', padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px' }} />
            <button type="button" onClick={searchScholar} disabled={scholarLoading || !scholarQuery.trim()} style={{ padding: '10px 12px', border: 'none', borderRadius: '6px', background: '#4285f4', color: 'white', cursor: scholarLoading ? 'wait' : 'pointer' }}>{scholarLoading ? 'Recherche...' : 'Rechercher'}</button>
          </div>
          {scholarResults.length > 0 && (
            <div style={{ display: 'grid', gap: '6px' }}>
              {scholarResults.map((result, index) => (
                <article key={`${result.title}-${index}`} style={{ padding: '8px', border: '1px solid #e5e7eb', borderRadius: '6px' }}>
                  <strong style={{ fontSize: '12px' }}>{result.title}</strong>
                  <div style={{ fontSize: '11px', color: '#6b7280' }}>{result.authors?.join(', ')}{result.year ? ` · ${result.year}` : ''}</div>
                  {result.url && <a href={result.url} target="_blank" rel="noreferrer" style={{ fontSize: '11px' }}>Voir la source</a>}
                </article>
              ))}
              <button type="button" onClick={importScholarResults} style={{ justifySelf: 'start', padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '6px', background: 'white', cursor: 'pointer' }}>Importer les résultats dans le projet</button>
            </div>
          )}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <input placeholder="ORCID (0000-0002-1825-0097)" value={orcidId} onChange={e => setOrcidId(e.target.value)} style={{ flex: 1, minWidth: '220px', padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px' }} />
            <button type="button" onClick={lookupOrcid} disabled={!orcidId.trim()} style={{ padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', background: 'white', cursor: 'pointer' }}>Consulter</button>
            <button type="button" onClick={linkOrcid} disabled={!orcidId.trim()} style={{ padding: '10px 12px', border: 'none', borderRadius: '6px', background: '#a6ce39', color: '#1f2937', cursor: 'pointer', fontWeight: 700 }}>Lier ORCID</button>
          </div>
          {orcidProfile && (
            <div style={{ fontSize: '12px', color: '#4b5563' }}>
              <strong>{orcidProfile.name || orcidProfile.orcidId}</strong>
              {orcidProfile.works.length > 0 && <div>{orcidProfile.works.length} titre(s) de travaux publics affichés.</div>}
            </div>
          )}
          <p style={{ margin: 0, fontSize: '11px', color: '#6b7280' }}>Google Scholar est une interface publique susceptible d’être limitée ou bloquée. ORCID utilise le profil public officiel.</p>
        </div>
      </section>

      <section style={{ padding: '16px', border: '1px solid #e5e7eb', borderRadius: '8px', background: '#f9fafb' }}>
        <h3 style={{ margin: '0 0 8px' }}>Intégration Zotero / Mendeley</h3>
        <p style={{ margin: '0 0 10px', fontSize: '12px', color: '#6b7280' }}>
          Zotero peut être synchronisé directement avec une bibliothèque utilisateur ou de groupe. Mendeley utilise l’import/export RIS disponible ci-dessus.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '8px' }}>
          <select value={zoteroLibraryType} onChange={e => setZoteroLibraryType(e.target.value as 'user' | 'group')} style={{ padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px' }}>
            <option value="user">Bibliothèque utilisateur Zotero</option>
            <option value="group">Groupe Zotero</option>
          </select>
          <input placeholder="ID bibliothèque Zotero *" value={zoteroLibraryId} onChange={e => setZoteroLibraryId(e.target.value)} style={{ padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px' }} />
          <input type="password" placeholder="Clé API Zotero *" value={zoteroApiKey} onChange={e => setZoteroApiKey(e.target.value)} style={{ padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px' }} />
        </div>
        <button type="button" onClick={syncZotero} disabled={zoteroLoading || !zoteroLibraryId.trim() || !zoteroApiKey.trim()} style={{ marginTop: '8px', padding: '8px 12px', border: 'none', borderRadius: '6px', background: '#cc2936', color: 'white', cursor: zoteroLoading ? 'wait' : 'pointer' }}>
          {zoteroLoading ? 'Synchronisation...' : 'Synchroniser Zotero'}
        </button>
      </section>

      <section style={{ padding: '16px', border: '1px solid #c4b5fd', borderRadius: '8px', background: '#faf5ff' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
          <div>
            <h3 style={{ margin: 0 }}>Suggestions IA de lectures</h3>
            {provider && <div style={{ marginTop: '3px', fontSize: '11px', color: '#6b7280' }}>Fournisseur : {provider === 'ollama' ? 'Ollama local' : 'DeepSeek'}</div>}
          </div>
          <button type="button" onClick={suggestReadings} disabled={suggestionsLoading} style={{ padding: '8px 12px', border: 'none', borderRadius: '6px', background: '#7c3aed', color: 'white', cursor: suggestionsLoading ? 'wait' : 'pointer' }}>
            {suggestionsLoading ? 'Recherche des pistes...' : 'Suggérer des lectures'}
          </button>
        </div>
        {suggestions.length === 0 ? (
          <p style={{ margin: 0, fontSize: '12px', color: '#6b7280' }}>Les suggestions doivent être vérifiées dans une base bibliographique avant usage scientifique.</p>
        ) : (
          <div style={{ display: 'grid', gap: '8px' }}>
            {suggestions.map((suggestion, index) => (
              <article key={`${suggestion.title}-${index}`} style={{ padding: '10px', border: '1px solid #e9d5ff', borderRadius: '6px', background: 'white' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                  <strong style={{ fontSize: '13px' }}>{suggestion.title}</strong>
                  <span style={{ fontSize: '10px', color: suggestion.status === 'verify' ? '#92400e' : '#166534', background: suggestion.status === 'verify' ? '#fffbeb' : '#f0fdf4', borderRadius: '10px', padding: '2px 8px' }}>
                    {suggestion.status === 'verify' ? 'À vérifier' : 'Piste connue'}
                  </span>
                </div>
                {suggestion.authors?.length > 0 && <div style={{ marginTop: '4px', fontSize: '12px', color: '#4b5563' }}>Auteurs / chercheurs : {suggestion.authors.join(', ')}</div>}
                {suggestion.reason && <p style={{ margin: '6px 0 0', fontSize: '12px', color: '#374151' }}>{suggestion.reason}</p>}
                {suggestion.search_terms?.length > 0 && <div style={{ marginTop: '6px', fontSize: '11px', color: '#6b7280' }}>Termes : {suggestion.search_terms.join(', ')}</div>}
              </article>
            ))}
            {searchQueries.length > 0 && (
              <div style={{ fontSize: '12px', color: '#4b5563' }}>
                <strong>Requêtes proposées :</strong> {searchQueries.join(' · ')}
              </div>
            )}
          </div>
        )}
      </section>

      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <h3 style={{ margin: 0 }}>Références ({references.length})</h3>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <label style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db', background: 'white', cursor: 'pointer' }}>
              Importer .bib / .ris
              <input type="file" accept=".bib,.bibtex,.ris,text/plain" onChange={importFile} style={{ display: 'none' }} />
            </label>
            <button type="button" onClick={exportText} disabled={references.length === 0} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db', background: 'white', cursor: references.length ? 'pointer' : 'not-allowed' }}>Exporter TXT</button>
            <button type="button" onClick={exportBibTeX} disabled={references.length === 0} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db', background: 'white', cursor: references.length ? 'pointer' : 'not-allowed' }}>Exporter BibTeX</button>
            <button type="button" onClick={() => exportCitationStyle('apa')} disabled={references.length === 0} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db', background: 'white', cursor: references.length ? 'pointer' : 'not-allowed' }}>APA</button>
            <button type="button" onClick={() => exportCitationStyle('chicago')} disabled={references.length === 0} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db', background: 'white', cursor: references.length ? 'pointer' : 'not-allowed' }}>Chicago</button>
            <button type="button" onClick={() => exportCitationStyle('mla')} disabled={references.length === 0} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db', background: 'white', cursor: references.length ? 'pointer' : 'not-allowed' }}>MLA</button>
          </div>
        </div>
        {loading ? <p>Chargement...</p> : references.length === 0 ? (
          <p style={{ color: '#6b7280' }}>Aucune référence enregistrée.</p>
        ) : (
          <div style={{ display: 'grid', gap: '8px' }}>
            {references.map(reference => (
              <article key={reference.id} style={{ display: 'flex', gap: '12px', justifyContent: 'space-between', padding: '12px', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
                <div>
                  <strong>{reference.title}</strong>
                  <div style={{ fontSize: '13px', color: '#4b5563', marginTop: '4px' }}>
                    {(Array.isArray(reference.authors) ? reference.authors : []).join(', ') || 'Auteur inconnu'}{reference.year ? ` · ${reference.year}` : ''}
                  </div>
                  {(reference.journal || reference.publisher) && <div style={{ fontSize: '12px', color: '#6b7280' }}>{reference.journal || reference.publisher}</div>}
                  {reference.doi && <div style={{ fontSize: '12px' }}>DOI : {reference.doi}</div>}
                </div>
                <button type="button" onClick={() => removeReference(reference.id)} style={{ alignSelf: 'start', border: 'none', background: 'transparent', color: '#b91c1c', cursor: 'pointer' }}>Supprimer</button>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
