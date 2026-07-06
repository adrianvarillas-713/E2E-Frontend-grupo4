// src/pages/AuthPage.tsx
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import type { Role } from '../types';

export const AuthPage: React.FC = () => {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  // Estados del formulario
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<Role>('PASSENGER');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      let userRole: Role;

      if (isLogin) {
        // Ejecuta login del contexto
        userRole = await login(email, password);
      } else {
        // Ejecuta registro del contexto
        userRole = await register({ firstName, lastName, email, password, role });
      }

      // Redirección inteligente basada en el rol devuelto
      if (userRole === 'PASSENGER') {
        navigate('/passenger');
      } else {
        navigate('/driver');
      }
    } catch (err: any) {
      // El README dice que los errores de la API vienen como { error: "mensaje" }
      setError(err.response?.data?.error || 'Ocurrió un error inesperado');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col justify-center items-center p-4">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-6">
          {isLogin ? 'Uber Login' : 'Crear Cuenta'}
        </h2>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Nombre</label>
                <input
                  type="text"
                  required
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-black focus:outline-none"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Apellido</label>
                <input
                  type="text"
                  required
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-black focus:outline-none"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              required
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-black focus:outline-none"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Contraseña</label>
            <input
              type="password"
              required
              minLength={isLogin ? undefined : 6} // README: mínimo 6 caracteres en registro
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-black focus:outline-none"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {!isLogin && (
            <div className="mb-2">
              <label className="block text-sm font-medium text-gray-700 mb-3">Quiero ser:</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  className={`py-3 px-4 rounded-xl border-2 text-sm font-bold transition-all duration-200 flex items-center justify-center gap-2 ${
                    role === 'PASSENGER' 
                      ? 'bg-blue-50 border-blue-600 text-blue-700 shadow-md transform scale-105' 
                      : 'bg-white border-gray-200 text-gray-500 hover:border-blue-200 hover:bg-gray-50'
                  }`}
                  onClick={() => setRole('PASSENGER')}
                >
                  {role === 'PASSENGER' && '✓'} Pasajero
                </button>
                <button
                  type="button"
                  className={`py-3 px-4 rounded-xl border-2 text-sm font-bold transition-all duration-200 flex items-center justify-center gap-2 ${
                    role === 'DRIVER' 
                      ? 'bg-green-50 border-green-600 text-green-700 shadow-md transform scale-105' 
                      : 'bg-white border-gray-200 text-gray-500 hover:border-green-200 hover:bg-gray-50'
                  }`}
                  onClick={() => setRole('DRIVER')}
                >
                  {role === 'DRIVER' && '✓'} Conductor
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white py-2 px-4 rounded-md font-semibold hover:bg-gray-800 transition-colors disabled:bg-gray-400"
          >
            {loading ? 'Procesando...' : isLogin ? 'Ingresar' : 'Registrarse'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            type="button"
            className="text-sm text-blue-600 hover:underline"
            onClick={() => {
              setIsLogin(!isLogin);
              setError(null);
            }}
          >
            {isLogin ? '¿No tienes cuenta? Regístrate aquí' : '¿Ya tienes cuenta? Inicia sesión'}
          </button>
        </div>
      </div>
    </div>
  );
};