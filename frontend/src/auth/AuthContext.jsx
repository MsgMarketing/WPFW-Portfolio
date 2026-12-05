import { createContext, useContext, useEffect, useState } from 'react';
import { getCurrentUser, loginUser, logoutUser, registerUser } from '../api/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  async function refreshUser() {
    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser);
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }

  // Vraagt bij opstarten en paginaverversing via GET /api/auth/me of de cookie nog geldig is
  useEffect(() => {
    refreshUser();
  }, []);

  async function login(email, password) {
    await loginUser(email, password);
    await refreshUser();
  }

  async function register(email, password) {
    return await registerUser(email, password);
  }

  async function logout() {
    await logoutUser();
    setUser(null);
  }

  const roles = user?.roles || [];
  const canEdit = roles.some((role) => role === 'Editor' || role === 'Admin');

  return (
    <AuthContext.Provider
      value={{
        user,
        roles,
        canEdit,
        authLoading,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth moet binnen een AuthProvider gebruikt worden.');
  }
  return context;
}
