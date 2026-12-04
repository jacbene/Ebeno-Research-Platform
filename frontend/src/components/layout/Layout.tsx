// frontend/src/components/layout/Layout.tsx
import React, { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer'; // ✅ NOUVEAU
import { useTheme } from '../../context/ThemeContext';
import { useRealtimeNotifications } from '../../hooks/useRealtimeNotifications';

interface LayoutProps {
  user: any;
  onLogout: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ user, onLogout }) => {
  const { colors } = useTheme();
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);

  useRealtimeNotifications({ currentUserId: user?.id || null });

  useEffect(() => {
    const updateConnection = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', updateConnection);
    window.addEventListener('offline', updateConnection);
    return () => {
      window.removeEventListener('online', updateConnection);
      window.removeEventListener('offline', updateConnection);
    };
  }, []);

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: colors.body,
      transition: 'background-color 0.3s ease',
      display: 'flex',
      flexDirection: 'column',
    }}>
      <a
        href="#main-content"
        style={{
          position: 'absolute',
          left: '-9999px',
          top: '8px',
          zIndex: 10000,
          background: colors.surface,
          color: colors.primary,
          padding: '10px 14px',
          borderRadius: '6px',
        }}
        onFocus={(event) => {
          event.currentTarget.style.left = '8px';
        }}
        onBlur={(event) => {
          event.currentTarget.style.left = '-9999px';
        }}
      >
        Aller au contenu principal
      </a>
      <Navbar user={user} onLogout={onLogout} />
      {!isOnline && (
        <div
          role="status"
          aria-live="polite"
          style={{
            padding: '10px 20px',
            backgroundColor: '#fff3cd',
            color: '#664d03',
            borderBottom: '1px solid #ffecb5',
            textAlign: 'center',
          }}
        >
          Vous êtes hors ligne. Les brouillons déjà ouverts restent disponibles ; les modifications seront synchronisées à la reconnexion.
        </div>
      )}
      <main id="main-content" tabIndex={-1} style={{ padding: '20px', flex: 1 }}>
        <Outlet />
      </main>
      <Footer /> {/* ✅ NOUVEAU */}
    </div>
  );
};
