// frontend/src/hooks/useFocusTrap.ts
import { useEffect, useRef } from 'react';

/**
 * Hook de focus trap pour les modales.
 * - Empêche Tab de sortir de la modale
 * - Capture Échap pour fermer
 * - Restaure le focus à l'élément déclencheur à la fermeture
 */
export const useFocusTrap = (
  isOpen: boolean,
  onClose: () => void,
  options?: { initialFocus?: React.RefObject<HTMLElement> }
) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    // Sauvegarder l'élément qui avait le focus avant l'ouverture
    triggerRef.current = document.activeElement as HTMLElement;

    // Focus initial
    const focusInitial = () => {
      const target = options?.initialFocus?.current
        || containerRef.current?.querySelector<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        )
        || containerRef.current;
      target?.focus();
    };

    // Délai pour laisser le DOM se stabiliser
    const timer = setTimeout(focusInitial, 50);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key !== 'Tab' || !containerRef.current) return;

      const focusable = containerRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    // Empêcher le scroll du body
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      // Restaurer le focus
      triggerRef.current?.focus();
    };
  }, [isOpen, onClose, options?.initialFocus]);

  return containerRef;
};
