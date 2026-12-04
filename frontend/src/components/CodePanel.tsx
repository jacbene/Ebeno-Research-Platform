// frontend/src/components/CodePanel.tsx
import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { CodeMemosModal } from './CodeMemosModal';

interface ProjectCode {
  name: string;
  color: string;
  count: number;
  segments: Array<{
    id: string;
    document_id: string;
    source_type?: 'transcription' | 'memo' | 'file';
    start_offset: number;
    end_offset: number;
    selected_text: string;
    source_title?: string;
  }>;
}

interface CodePanelProps {
  projectId: string;
  onFilterChange: (codeName: string | null) => void;
  activeFilter: string | null;
  refreshTrigger?: number;
  onSegmentOpen?: (segment: ProjectCode['segments'][number]) => void;
}

export const CodePanel: React.FC<CodePanelProps> = ({ projectId, onFilterChange, activeFilter, refreshTrigger, onSegmentOpen }) => {
  const [codes, setCodes] = useState<ProjectCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [memoModal, setMemoModal] = useState<{ open: boolean; codeName: string; color: string }>({
    open: false, codeName: '', color: '#4A6CF7'
  });

  useEffect(() => {
    const fetchCodes = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/codes/project/${projectId}`);
        // ✅ SÉCURITÉ
        if (res.data.success && Array.isArray(res.data.codes)) {
          setCodes(res.data.codes);
        } else {
          setCodes([]);
        }
      } catch (err) {
        console.error('Erreur chargement codes projet', err);
        setCodes([]);
      } finally {
        setLoading(false);
      }
    };
    fetchCodes();
  }, [projectId, refreshTrigger]);

  const exportCaqdas = async () => {
    try {
      const res = await api.get(`/codes/project/${projectId}/export/caqdas`, {
        responseType: 'blob',
      });
      const url = URL.createObjectURL(res.data);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'ebeno-caqdas-export.csv';
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Erreur export CAQDAS', err);
    }
  };

  if (loading) return <p style={{ fontSize: '13px', color: '#666' }}>Chargement des codes...</p>;
  
  // ✅ SÉCURITÉ
  const safeCodes = Array.isArray(codes) ? codes : [];
  if (safeCodes.length === 0) return <p style={{ fontSize: '13px', color: '#666' }}>Aucun code pour ce projet. Sélectionnez du texte pour en créer.</p>;

  const total = safeCodes.reduce((acc, c) => acc + c.count, 0);
  const activeCode = activeFilter
    ? safeCodes.find(code => code.name === activeFilter)
    : null;
  const maxFrequency = safeCodes.reduce((maximum, code) => Math.max(maximum, code.count), 1);

  return (
    <>
      <div style={{ padding: '12px', backgroundColor: '#f9fafb', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 'bold', color: '#111' }}>
            🏷️ Codes du projet ({safeCodes.length})
          </h4>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', color: '#666' }}>
              {total} segment{total > 1 ? 's' : ''}
            </span>
            <button
              type="button"
              onClick={exportCaqdas}
              title="Export compatible NVivo / MAXQDA"
              style={{ padding: '5px 8px', border: '1px solid #d1d5db', borderRadius: '6px', background: 'white', cursor: 'pointer', fontSize: '11px' }}
            >
              Export NVivo / MAXQDA
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <button
            onClick={() => onFilterChange(null)}
            style={{
              padding: '6px 10px',
              fontSize: '12px',
              fontWeight: activeFilter === null ? 'bold' : 'normal',
              backgroundColor: activeFilter === null ? '#4A6CF7' : '#e5e7eb',
              color: activeFilter === null ? 'white' : '#374151',
              border: 'none',
              borderRadius: '20px',
              cursor: 'pointer',
            }}
          >
            Tous
          </button>
          
          {safeCodes.map((code) => (
            <div key={code.name} style={{ display: 'flex', alignItems: 'center' }}>
              <button
                onClick={() => onFilterChange(code.name)}
                style={{
                  padding: '6px 10px',
                  fontSize: '12px',
                  fontWeight: activeFilter === code.name ? 'bold' : 'normal',
                  backgroundColor: activeFilter === code.name ? code.color : `${code.color}20`,
                  color: activeFilter === code.name ? 'white' : '#374151',
                  border: `1px solid ${code.color}`,
                  borderRight: 'none',
                  borderRadius: '20px 0 0 20px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                {code.name}
                <span style={{
                  backgroundColor: activeFilter === code.name ? 'white' : code.color,
                  color: activeFilter === code.name ? code.color : 'white',
                  padding: '0 6px',
                  borderRadius: '10px',
                  fontSize: '10px',
                  fontWeight: 'bold',
                }}>
                  {code.count}
                </span>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setMemoModal({ open: true, codeName: code.name, color: code.color });
                }}
                title="Voir les notes analytiques"
                style={{
                  padding: '6px 8px',
                  backgroundColor: '#f3f4f6',
                  border: `1px solid ${code.color}`,
                  borderRadius: '0 20px 20px 0',
                  cursor: 'pointer',
                  fontSize: '12px',
                }}
              >
                📝
              </button>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: '12px', padding: '12px', backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
        <h4 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#111' }}>
          Fréquence des codes
        </h4>
        <div style={{ display: 'grid', gap: '8px' }} role="img" aria-label="Graphique de fréquence des codes">
          {safeCodes.map(code => {
            const percentage = total > 0 ? Math.round(code.count / total * 100) : 0;
            const width = Math.max(2, Math.round(code.count / maxFrequency * 100));
            return (
              <button
                key={`frequency-${code.name}`}
                type="button"
                onClick={() => onFilterChange(code.name)}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(90px, 150px) 1fr 52px',
                  alignItems: 'center',
                  gap: '8px',
                  width: '100%',
                  border: 'none',
                  background: 'transparent',
                  padding: '4px',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
                title={`${code.name} : ${code.count} segments (${percentage} %)`}
              >
                <span style={{ fontSize: '12px', color: '#374151', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {code.name}
                </span>
                <span style={{ height: '12px', borderRadius: '6px', backgroundColor: '#e5e7eb', overflow: 'hidden' }}>
                  <span style={{ display: 'block', width: `${width}%`, height: '100%', borderRadius: '6px', backgroundColor: code.color }} />
                </span>
                <span style={{ fontSize: '11px', color: '#4b5563', textAlign: 'right' }}>
                  {code.count} · {percentage}%
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {activeCode && (
        <div style={{ marginTop: '12px', padding: '12px', backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
          <h4 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#111' }}>
            Extraits associés — {activeCode.name} ({activeCode.count})
          </h4>
          {activeCode.segments.length === 0 ? (
            <p style={{ margin: 0, fontSize: '12px', color: '#666' }}>Aucun extrait associé.</p>
          ) : (
            <div style={{ display: 'grid', gap: '8px' }}>
              {activeCode.segments.map(segment => (
                <button
                  key={segment.id}
                  type="button"
                  onClick={() => onSegmentOpen?.(segment)}
                  style={{
                    display: 'block',
                    width: '100%',
                    margin: 0,
                    padding: '10px 12px',
                    border: 'none',
                    borderLeft: `4px solid ${activeCode.color}`,
                    backgroundColor: '#f9fafb',
                    borderRadius: '4px',
                    color: '#374151',
                    textAlign: 'left',
                    cursor: onSegmentOpen ? 'pointer' : 'default',
                  }}
                  aria-label={`Voir l’extrait « ${segment.selected_text} » dans ${segment.source_title || 'sa source'}`}
                >
                  <span style={{ display: 'block', fontSize: '11px', color: '#6b7280', marginBottom: '4px' }}>
                    {segment.source_title || 'Source sans titre'} · caractères {segment.start_offset + 1}-{segment.end_offset}
                    {segment.source_type ? ` · ${segment.source_type}` : ''}
                  </span>
                  <span style={{ display: 'block', fontSize: '13px', whiteSpace: 'pre-wrap' }}>
                    « {segment.selected_text} »
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <CodeMemosModal
        isOpen={memoModal.open}
        onClose={() => setMemoModal({ ...memoModal, open: false })}
        projectId={projectId}
        codeName={memoModal.codeName}
        codeColor={memoModal.color}
      />
    </>
  );
};
