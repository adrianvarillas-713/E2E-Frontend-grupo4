
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import type { Trip } from '../types';

export const PassengerDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);


  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const response = await api.get<Trip[]>('/trips');
        setTrips(response.data);
      } catch (err) {
        setError('No se pudieron cargar los viajes.');
      } finally {
        setLoading(false);
      }
    };

    fetchTrips();
  }, []);


  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <span className="bg-yellow-100 text-yellow-800 text-xs font-medium me-2 px-2.5 py-0.5 rounded border border-yellow-300">Pendiente</span>;
      case 'IN_PROGRESS':
        return <span className="bg-blue-100 text-blue-800 text-xs font-medium me-2 px-2.5 py-0.5 rounded border border-blue-300">En Progreso</span>;
      case 'COMPLETED':
        return <span className="bg-green-100 text-green-800 text-xs font-medium me-2 px-2.5 py-0.5 rounded border border-green-300">Completado</span>;
      default:
        return <span>{status}</span>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        
        {/* Cabecera del Dashboard */}
        <div className="flex justify-between items-center mb-8 bg-white p-4 rounded-lg shadow">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              ¡Hola, {user?.firstName}! {/* Mostramos el nombre del usuario */}
            </h1>
            <p className="text-sm text-gray-500">Panel de Pasajero</p>
          </div>
          <button 
            onClick={logout}
            className="text-red-600 hover:bg-red-50 px-4 py-2 rounded-md transition-colors"
          >
            Cerrar Sesión
          </button>
        </div>

        {/* Botón Gigante para Pedir Viaje */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/passenger/new-trip')}
            className="w-full bg-black text-white text-lg font-bold py-4 rounded-xl shadow-lg hover:bg-gray-800 transition-transform transform hover:scale-[1.01]"
          >
            + Solicitar Nuevo Viaje
          </button>
        </div>

        {/* Lista de Viajes */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold text-gray-800">Mis Viajes</h2>
          </div>
          
          <div className="p-4">
            {loading ? (
              <p className="text-center text-gray-500">Cargando viajes...</p>
            ) : error ? (
              <p className="text-center text-red-500">{error}</p>
            ) : trips.length === 0 ? (
              <p className="text-center text-gray-500 py-4">Aún no has realizado ningún viaje.</p>
            ) : (
              <div className="space-y-4">
                {trips.map((trip) => (
                  <div key={trip.id} className="border rounded-lg p-4 flex justify-between items-center hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => navigate(`/passenger/trip/${trip.id}`)}>
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-bold text-gray-700">Viaje #{trip.id}</span>
                        {getStatusBadge(trip.status)} {/* Badge de estado */}
                      </div>
                      <div className="text-sm text-gray-600">
                        <p>📍 <strong>Origen:</strong> {trip.pickupAddress}</p>
                        <p>🏁 <strong>Destino:</strong> {trip.dropoffAddress}</p>
                      </div>
                    </div>
                    <div className="text-right text-sm text-gray-500">
                      <p>{new Date(trip.requestedAt).toLocaleDateString()}</p>
                      <p>Ver detalle →</p>
                    </div>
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