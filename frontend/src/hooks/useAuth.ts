// hooks/useAuth.ts
import { useAuthStore } from '../stores/authStore';
import { useEffect } from 'react';

export const useAuth = () => {
  const { user, token, isLoading, isAuthenticated, login, logout } = useAuthStore();

  // L'hydratation est déjà gérée par zustand/persist
  useEffect(() => {
    // no-op : conservé pour compatibilité
  }, []);

  return {
    user,
    token,
    isLoading,
    isAuthenticated,
    login,
    logout,
    // Dérivés du user (cohérent avec AdminGuard.tsx)
    isAdmin: user?.role?.toUpperCase() === 'ADMIN',
    isVerified: !!user?.isVerified,
    fullName: user?.name || '',
  };
};
