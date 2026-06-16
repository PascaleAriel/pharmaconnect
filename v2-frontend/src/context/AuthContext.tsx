import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authAPI, pharmaciesAPI } from '../services/api';

interface User {
  id_utilisateur: number;
  nom: string;
  prenom: string;
  email: string;
  idrole: number;
  roleName: string;
  telephone?: string;
  adresse?: string;
  genre?: string;
  date_naissance?: string;
  photo_profil?: string;
  id_pharmacie?: number | null;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = sessionStorage.getItem('token');
    const savedUser = sessionStorage.getItem('user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const response = await authAPI.login({ email, motdepasse: password });
    const { access_token, user: userData } = response.data;
    
    setToken(access_token);
    setUser(userData);
    sessionStorage.setItem('token', access_token);
    sessionStorage.setItem('user', JSON.stringify(userData));

    // Si l'utilisateur appartient à une pharmacie, on pré-remplit le sessionStorage
    if (userData.id_pharmacie) {
      sessionStorage.setItem('pendingPharmacieSync', userData.id_pharmacie.toString());
    }

    return userData;
  };

  const register = async (data: any) => {
    await authAPI.register(data);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('pharmacieActive');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, isAuthenticated: !!token, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
