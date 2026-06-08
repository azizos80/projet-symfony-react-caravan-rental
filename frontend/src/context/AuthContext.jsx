import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('mouka_user');
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch { /* ignore */ }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const data = await authAPI.login(email, password);
    localStorage.setItem('mouka_token', data.token);
    localStorage.setItem('mouka_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const register = async (data) => {
    const responseData = await authAPI.register(data);
    localStorage.setItem('mouka_token', responseData.token);
    localStorage.setItem('mouka_user', JSON.stringify(responseData.user));
    setUser(responseData.user);
    return responseData.user;
  };

  const logout = () => {
    localStorage.removeItem('mouka_token');
    localStorage.removeItem('mouka_user');
    setUser(null);
  };

  const isAdmin = user?.role === 'ROLE_ADMIN';
  const isProprietaire = user?.role === 'ROLE_PROPRIETAIRE';
  const isAuthenticated = !!user;
  const firstName = user?.nom_complet?.split(' ')[0] || '';

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading, isAdmin, isProprietaire, isAuthenticated, firstName }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
