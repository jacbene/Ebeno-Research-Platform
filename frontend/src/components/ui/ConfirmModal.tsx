// frontend/src/components/ui/ConfirmModal.tsx
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useFocusTrap } from '../../hooks/useFocusTrap';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  isDanger?: boolean;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen, title, message, onConfirm, onCancel,
  confirmText, cancelText, isDanger = false
}) => {
  const { t } = useTranslation();
  const containerRef = useFocusTrap(isOpen, onCancel);
  if (!isOpen) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000, padding: '20px' }}>
      <div ref={containerRef} role="dialog" aria-modal="true" aria-labelledby="confirm-modal-title" style={{ backgroundColor: '#fff', borderRadius: '12px', padding: '24px', maxWidth: '420px', width: '100%', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
        <h3 id="confirm-modal-title" style={{ margin: '0 0 12px 0', fontSize: '18px', fontWeight: 'bold', color: '#1a1a1a' }}>
           {title}
        </h3>
        <p style={{ color: '#666', fontSize: '14px', marginBottom: '24px', lineHeight: 1.5 }}>
          {message}
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <button
            onClick={onCancel}
            style={{ padding: '10px 20px', borderRadius: '8px', border: '1px solid #ddd', background: '#fff', cursor: 'pointer', fontSize: '14px' }}
          >
            {cancelText || t('common.cancel', 'Annuler')}
          </button>
          <button
            onClick={onConfirm}
            style={{ padding: '10px 20px', borderRadius: '8px', border: 'none', background: isDanger ? '#EF4444' : '#4A6CF7', color: '#fff', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' }}
          >
            {confirmText || t('common.confirm', 'Confirmer')}
          </button>
        </div>
      </div>
    </div>
  );
};
