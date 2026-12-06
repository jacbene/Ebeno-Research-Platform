// frontend/src/components/ui/IconButton.tsx
import React, { forwardRef } from 'react';

type IconButtonVariant = 'ghost' | 'primary' | 'danger' | 'outline';
type IconButtonSize = 'sm' | 'md' | 'lg';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Description accessible pour les lecteurs d'écran (obligatoire) */
  label: string;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  /** Contenu visuel (icône SVG, emoji, texte court) */
  children: React.ReactNode;
}

const SIZE_CLASSES: Record<IconButtonSize, string> = {
  sm: 'p-1.5 text-sm',
  md: 'p-2 text-base',
  lg: 'p-3 text-lg',
};

const VARIANT_CLASSES: Record<IconButtonVariant, string> = {
  ghost: 'bg-transparent hover:bg-gray-100 text-gray-700',
  primary: 'bg-blue-600 hover:bg-blue-700 text-white',
  danger: 'bg-red-600 hover:bg-red-700 text-white',
  outline: 'border border-gray-300 hover:bg-gray-50 text-gray-700',
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ label, variant = 'ghost', size = 'md', className = '', children, type = 'button', ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        aria-label={label}
        title={label}
        className={`inline-flex items-center justify-center rounded-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${SIZE_CLASSES[size]} ${VARIANT_CLASSES[variant]} ${className}`}
        {...props}
      >
        <span aria-hidden="true">{children}</span>
      </button>
    );
  }
);

IconButton.displayName = 'IconButton';

export default IconButton;
