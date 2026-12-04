// frontend/src/components/CooccurrencePanel.tsx
import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

interface CooccurrencePanelProps {
  projectId: string;
  refreshTrigger?: number;
}

export const CooccurrencePanel: React.FC<CooccurrencePanelProps> = ({ projectId, refreshTrigger }) => {
  const [codes, setCodes] = useState<string[]>([]);
  const [matrix, setMatrix] = useState<Record<string, Record<string, number>>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMatrix = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/codes/cooccurrence/${projectId}`);
        if (res.data.success) {
          setCodes(res.data.codes);
          setMatrix(res.data.matrix);
        }
      } catch (err) {
        console.error('Erreur chargement co-occurrence', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMatrix();
  }, [projectId, refreshTrigger]);

 // ✅ 1. D'abord, vérifier le chargement
if (loading) return <p style={{ fontSize: '13px', color: '#666' }}>Chargement de la matrice...</p>;

// ✅ 2. Ensuite, vérifier le nombre de codes (une fois les données chargées)
if (codes.length < 2) {
  return (
    <div style={{ padding: '20px', textAlign: 'center', color: '#666', fontSize: '13px' }}>
      Il faut au moins 2 codes pour voir une matrice de co-occurrence.
    </div>
  );
}

  // Trouver la valeur maximale pour normaliser les couleurs
  let maxVal = 1;
  codes.forEach(a => codes.forEach(b => {
    if (matrix[a]?.[b] > maxVal) maxVal = matrix[a][b];
  }));

  const getCellColor = (value: number) => {
    if (value === 0) return '#f3f4f6';
    const intensity = value / maxVal;
    // Dégradé de jaune clair à orange foncé
    return `rgba(245, 158, 11, ${0.15 + intensity * 0.85})`;
  };

  const exportCsv = () => {
    const rows = [
      ['Code', ...codes],
      ...codes.map(rowCode => [
        rowCode,
        ...codes.map(colCode => String(matrix[rowCode]?.[colCode] || 0)),
      ]),
    ];
    const csv = rows
      .map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(';'))
      .join('\n');
    const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'cooccurrence-codes.csv';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ padding: '8px 0' }}>
      <div style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
          <h3 style={{ margin: 0, fontSize: '16px', color: '#111' }}>
            🔗 Matrice de co-occurrence
          </h3>
          <button
            type="button"
            onClick={exportCsv}
            style={{ padding: '6px 10px', border: '1px solid #d1d5db', borderRadius: '6px', background: 'white', cursor: 'pointer', fontSize: '12px' }}
          >
            Exporter CSV
          </button>
        </div>
        <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#666' }}>
          Nombre de documents où les deux codes apparaissent ensemble.
        </p>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ borderCollapse: 'collapse', minWidth: '100%' }}>
          <thead>
            <tr>
              <th style={{ padding: '8px', border: '1px solid #e5e7eb', backgroundColor: '#f9fafb', fontSize: '11px', textAlign: 'left' }}>
                Code
              </th>
              {codes.map(code => (
                <th key={code} style={{
                  padding: '8px',
                  border: '1px solid #e5e7eb',
                  backgroundColor: '#f9fafb',
                  fontSize: '11px',
                  textAlign: 'center',
                  writingMode: 'vertical-rl',
                  transform: 'rotate(180deg)',
                  height: '100px',
                }}>
                  {code}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {codes.map(rowCode => (
              <tr key={rowCode}>
                <td style={{
                  padding: '8px',
                  border: '1px solid #e5e7eb',
                  fontWeight: 'bold',
                  fontSize: '12px',
                  backgroundColor: '#f9fafb',
                  whiteSpace: 'nowrap',
                }}>
                  {rowCode}
                </td>
                {codes.map(colCode => {
                  const value = matrix[rowCode]?.[colCode] || 0;
                  return (
                    <td key={colCode} style={{
                      padding: '8px',
                      border: '1px solid #e5e7eb',
                      textAlign: 'center',
                      fontSize: '12px',
                      backgroundColor: getCellColor(value),
                      color: value > maxVal * 0.6 ? 'white' : '#374151',
                      fontWeight: value > 0 ? 'bold' : 'normal',
                      minWidth: '40px',
                    }}>
                      {value}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={{ margin: '12px 0 0 0', fontSize: '11px', color: '#666', fontStyle: 'italic' }}>
        💡 Plus la case est foncée, plus les deux codes sont fortement liés dans le projet.
      </p>
    </div>
  );
};
