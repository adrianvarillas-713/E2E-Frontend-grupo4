// src/context/AuthContext.tsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';
import type { User, Role } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<Role>;
  register: (data: any) => Promise<Role>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // 1. Validar token al cargar la app (Persistencia de sesión)
  useEffect(() => {
    const checkLoggedIn = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          // Si hay token, pedimos el perfil actual al backend
          const response = await api.get<User>('/users/me');
          setUser(response.data);
        } catch (error) {
          console.error("Token inválido o expirado");
          localStorage.removeItem('token');
        }
      }
      setLoading(false); // Terminó de verificar
    };

    checkLoggedIn();
  }, []);

  // 2. Función de Login
  const login = async (email: string, password: string): Promise<Role> => {
    // Petición al endpoint público de login
    const response = await api.post<{ token: string }>('/auth/login', { email, password });
    const { token } = response.data;
    
    localStorage.setItem('token', token);
    
    // Inmediatamente obtenemos el perfil del usuario para saber su rol
    const userResponse = await api.get<User>('/users/me');
    setUser(userResponse.data);
    
    return userResponse.data.role; // Retornamos el rol para saber a dónde redirigir
  };

  // 3. Función de Registro
  const register = async (registerData: any): Promise<Role> => {
    // Petición al endpoint público de registro
    const response = await api.post<{ token: string }>('/auth/register', registerData);
    const { token } = response.data;
    
    localStorage.setItem('token', token);
    
    const userResponse = await api.get<User>('/users/me');
    setUser(userResponse.data);
    
    return userResponse.data.role;
  };

  // 4. Función de Cerrar Sesión
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook personalizado para usar el contexto fácilmente
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};