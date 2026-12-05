// frontend/src/components/AIProvenance.tsx
import React from 'react';
import { useTranslation } from 'react-i18next';

export type AIStatus = 'suggested' | 'validated' | 'rejected';

export interface AIProvenanceProps {
  provider?: string | null;
  mode?: 'local' | 'cloud' | null;
  status?: AIStatus;
  onValidate?: () => void;
  onReject?: () => void;
  onReset?: () => void;
  compact?: boolean;
  sourceLabel?: string;
  sourceHref?: string;
}

const PROVIDER_LABELS: Record<string, string> = {
  ollama: 'Ollama',
  deepseek: 'DeepSeek',
  openai: 'OpenAI',
  deepgram: 'Deepgram',
  heuristic: 'Méthode heuristique',
};

export const AIProvenance: React.FC<AIProvenanceProps> = ({
  provider,
  mode,
  status = 'suggested',
  onValidate,
  onReject,
  onReset,
  compact = false,
  sourceLabel,
  sourceHref,
}) => {
  const { t } = useTranslation();

  const statusConfig = {
    suggested: {
      emoji: '🤖',
      label: t('aiProvenance.suggested', 'Suggéré par IA'),
      bg: '#fef3c7',
      color: '#92400e',
      border: '#fcd34d',
    },
    validated: {
      emoji: '✅',
      label: t('aiProvenance.validated', 'Vérifié par le chercheur'),
      bg: '#d1fae5',
      color: '#065f46',
      border: '#6ee7b7',
    },
    rejected: {
      emoji: '❌',
      label: t('aiProvenance.rejected', 'Rejeté'),
      bg: '#f3f4f6',
      color: '#6b7280',
      border: '#d1d5db',
    },
  }[status];

  const providerLabel = provider ? (PROVIDER_LABELS[provider] || provider) : null;
  const modeLabel = mode === 'local' ? 'local' : mode === 'cloud' ? 'cloud' : null;
  const providerInfo = [providerLabel, modeLabel ? `(${modeLabel})` : null]
    .filter(Boolean)
    .join(' ');

  const containerStyle: React.CSSProperties = compact
    ? { display: 'inline-flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', fontSize: '12px' }
    : {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        flexWrap: 'wrap',
        padding: '8px 12px',
        marginTop: '8px',
        backgroundColor: statusConfig.bg,
        border: `1px solid ${statusConfig.border}`,
        borderRadius: '8px',
        fontSize: '13px',
      };

  return (
    <div style={containerStyle} role="status" aria-live="polite">
      <span style={{ color: statusConfig.color, fontWeight: 600 }}>
        {statusConfig.emoji} {statusConfig.label}
      </span>
      {providerInfo && (
        <span style={{ color: statusConfig.color, opacity: 0.85 }}>
          · {providerInfo}
        </span>
      )}
      {sourceHref && sourceLabel && (
        <a
          href={sourceHref}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            marginLeft: 'auto',
            color: statusConfig.color,
            textDecoration: 'underline',
            fontWeight: 500,
          }}
        >
          📄 {sourceLabel}
        </a>
      )}
      {status === 'suggested' && (onValidate || onReject) && (
        <div style={{ display: 'flex', gap: '6px', marginLeft: 'auto' }}>
          {onValidate && (
            <button
              onClick={onValidate}
              style={{
                padding: '4px 10px',
                backgroundColor: '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 600,
              }}
            >
              ✓ Valider
            </button>
          )}
          {onReject && (
            <button
              onClick={onReject}
              style={{
                padding: '4px 10px',
                backgroundColor: '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 600,
              }}
            >
              ✕ Rejeter
            </button>
          )}
        </div>
      )}
      {status !== 'suggested' && onReset && (
        <button
          onClick={onReset}
          style={{
            marginLeft: 'auto',
            padding: '4px 10px',
            backgroundColor: 'transparent',
            color: statusConfig.color,
            border: `1px solid ${statusConfig.color}`,
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '12px',
          }}
        >
          ↺ Réinitialiser
        </button>
      )}
    </div>
  );
};

export default AIProvenance;
