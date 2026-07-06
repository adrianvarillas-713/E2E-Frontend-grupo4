// src/pages/DriverDashboard.tsx
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import type { Trip } from '../types';

export const DriverDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  const [pendingTrips, setPendingTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Cargamos los viajes que están esperando conductor
  const fetchPendingTrips = async () => {
    try {
      // El backend debería tener un endpoint para ver viajes pendientes
      const response = await api.get<Trip[]>('/trips/pending');
      setPendingTrips(response.data);
      setError(null);
    } catch (err) {
      setError('No se pudieron cargar los viajes pendientes.');
    } finally {
      setLoading(false);
    }
  };

  // Efecto de POLLING para el conductor (revisa si hay nuevos viajes cada 5 segundos)
  useEffect(() => {
    fetchPendingTrips();
    
    const intervalId = setInterval(() => {
      fetchPendingTrips();
    }, 5000);

    return () => clearInterval(intervalId);
  }, []);

  // Función para aceptar un viaje
  const handleAcceptTrip = async (tripId: number) => {
    try {
      // ¡Cambiamos api.post por api.put!
      await api.patch(`/trips/${tripId}/accept`); 
      
      navigate(`/driver/trip/${tripId}`);
    } catch (err) {
      alert('Error al aceptar el viaje. Quizás otro conductor ya lo tomó.');
      fetchPendingTrips(); 
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        
        {/* Cabecera del Dashboard */}
        <div className="flex justify-between items-center mb-8 bg-gray-900 p-4 rounded-lg shadow text-white">
          <div>
            <h1 className="text-2xl font-bold">
              ¡Hola, {user?.firstName}! 🚙
            </h1>
            <p className="text-sm text-gray-300">Panel de Conductor</p>
          </div>
          <button 
            onClick={logout}
            className="text-red-400 hover:text-red-300 hover:bg-gray-800 px-4 py-2 rounded-md transition-colors"
          >
            Cerrar Sesión
          </button>
        </div>

        {/* Lista de Viajes Pendientes */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="p-4 border-b bg-yellow-50">
            <h2 className="text-xl font-semibold text-yellow-800">
              Solicitudes de Viaje ({pendingTrips.length})
            </h2>
          </div>
          
          <div className="p-4">
            {loading ? (
              <p className="text-center text-gray-500">Buscando pasajeros cerca...</p>
            ) : error ? (
              <p className="text-center text-red-500">{error}</p>
            ) : pendingTrips.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No hay viajes pendientes en este momento.</p>
            ) : (
              <div className="space-y-4">
                {pendingTrips.map((trip) => (
                  <div key={trip.id} className="border-2 border-dashed border-gray-300 rounded-lg p-5 flex flex-col md:flex-row justify-between items-center hover:border-yellow-400 transition-colors bg-gray-50">
                    <div className="mb-4 md:mb-0 w-full md:w-auto">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="bg-gray-200 text-gray-700 text-xs font-bold px-2 py-1 rounded">Viaje #{trip.id}</span>
                        <span className="text-sm font-medium text-gray-600">👤 Pasajero: {trip.passenger.firstName}</span>
                      </div>
                      <div className="text-sm text-gray-800 space-y-1">
                        <p>📍 <strong>Recoger en:</strong> {trip.pickupAddress}</p>
                        <p>🏁 <strong>Llevar a:</strong> {trip.dropoffAddress}</p>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleAcceptTrip(trip.id)}
                      className="w-full md:w-auto bg-green-600 text-white font-bold py-3 px-8 rounded-lg shadow hover:bg-green-700 transition-transform transform hover:scale-105"
                    >
                      Aceptar Viaje
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};