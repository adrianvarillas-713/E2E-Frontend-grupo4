
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import type { User } from '../types';

export const NewTrip: React.FC = () => {
  const navigate = useNavigate();
  const [pickupAddress, setPickupAddress] = useState('');
  const [dropoffAddress, setDropoffAddress] = useState('');
  const [availableDrivers, setAvailableDrivers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);


  useEffect(() => {
    const fetchDrivers = async () => {
      try {
        const response = await api.get<User[]>('/drivers/available');
        setAvailableDrivers(response.data);
      } catch (err) {
        console.error("Error cargando conductores", err);
      }
    };
    fetchDrivers();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      
      const response = await api.post('/trips', { pickupAddress, dropoffAddress });
      
      
      const newTripId = response.data.id;
      
      
      navigate(`/passenger/trip/${newTripId}`);
    } catch (err: any) {
      setError(err.response?.data?.error || 'No se pudo solicitar el viaje');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 flex flex-col items-center justify-center">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md relative">
        
        {/* Botón para regresar al Dashboard */}
        <button 
          onClick={() => navigate('/passenger')}
          className="absolute top-4 left-4 text-gray-400 hover:text-black"
        >
          ← Volver
        </button>

        <h2 className="text-2xl font-bold text-gray-800 text-center mb-6 mt-4">¿A dónde vamos?</h2>

        {/* Indicador de conductores disponibles */}
        <div className="mb-6 p-3 bg-blue-50 border border-blue-200 rounded-lg text-center">
          <span className="text-blue-800 font-medium">
            🚗 Hay {availableDrivers.length} conductores disponibles cerca de ti.
          </span>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Punto de Recogida</label>
            <input
              type="text"
              required
              placeholder="Ej. Av. Javier Prado 100"
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-3 shadow-sm focus:border-black focus:outline-none bg-gray-50"
              value={pickupAddress}
              onChange={(e) => setPickupAddress(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Destino</label>
            <input
              type="text"
              required
              placeholder="Ej. Miraflores, Lima"
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-3 shadow-sm focus:border-black focus:outline-none bg-gray-50"
              value={dropoffAddress}
              onChange={(e) => setDropoffAddress(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white text-lg font-bold py-4 rounded-xl shadow-md hover:bg-gray-800 transition-colors mt-4 disabled:bg-gray-400"
          >
            {loading ? 'Buscando viaje...' : 'Confirmar Viaje'}
          </button>
        </form>

      </div>
    </div>
  );
};