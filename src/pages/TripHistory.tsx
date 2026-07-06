
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import type { Trip } from '../types';

export const TripHistory: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const response = await api.get<Trip[]>('/trips');
        // Ordenamos los viajes del más reciente al más antiguo
        const sortedTrips = response.data.sort((a, b) => b.id - a.id);
        setTrips(sortedTrips);
      } catch (err) {
        console.error('Error cargando el historial', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTrips();
  }, []);

 
  const filteredTrips = statusFilter === 'ALL' 
    ? trips 
    : trips.filter(trip => trip.status === statusFilter);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <span className="bg-yellow-100 text-yellow-800 text-xs font-bold px-2.5 py-0.5 rounded">Pendiente</span>;
      case 'IN_PROGRESS':
        return <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2.5 py-0.5 rounded">En Progreso</span>;
      case 'COMPLETED':
        return <span className="bg-green-100 text-green-800 text-xs font-bold px-2.5 py-0.5 rounded">Completado</span>;
      default:
        return <span>{status}</span>;
    }
  };

  // Botón para regresar al dashboard correcto según el rol
  const handleGoBack = () => {
    if (user?.role === 'DRIVER') navigate('/driver');
    else navigate('/passenger');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto">
        
        <div className="flex items-center gap-4 mb-8">
          <button onClick={handleGoBack} className="text-gray-500 hover:text-black font-bold">
            ← Volver al Panel
          </button>
          <h1 className="text-2xl font-bold text-gray-800">Historial de Viajes</h1>
        </div>

        {/* Filtros */}
        <div className="bg-white p-4 rounded-lg shadow mb-6 flex items-center gap-4">
          <span className="font-medium text-gray-700">Filtrar por estado:</span>
          <select 
            className="border border-gray-300 rounded-md p-2 focus:outline-none focus:border-black"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">Todos los viajes</option>
            <option value="COMPLETED">Solo Completados</option>
            <option value="IN_PROGRESS">En Progreso</option>
            <option value="PENDING">Pendientes</option>
          </select>
        </div>

        {/* Tabla de Historial */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {loading ? (
            <p className="p-8 text-center text-gray-500">Cargando tu historial...</p>
          ) : filteredTrips.length === 0 ? (
            <p className="p-8 text-center text-gray-500">No se encontraron viajes con este filtro.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-gray-500">
                <thead className="text-xs text-gray-700 uppercase bg-gray-100 border-b">
                  <tr>
                    <th className="px-6 py-4">ID</th>
                    <th className="px-6 py-4">Ruta</th>
                    <th className="px-6 py-4">{user?.role === 'DRIVER' ? 'Pasajero' : 'Conductor'}</th>
                    <th className="px-6 py-4 text-center">Estado</th>
                    <th className="px-6 py-4 text-center">Calificación</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTrips.map((trip) => (
                    <tr key={trip.id} className="bg-white border-b hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-bold text-gray-900">#{trip.id}</td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1">
                          <span className="text-xs">📍 {trip.pickupAddress}</span>
                          <span className="text-xs">🏁 {trip.dropoffAddress}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-gray-700">
                        {user?.role === 'DRIVER' 
                          ? `${trip.passenger.firstName} ${trip.passenger.lastName}`
                          : trip.driver ? `${trip.driver.firstName} ${trip.driver.lastName}` : 'N/A'
                        }
                      </td>
                      <td className="px-6 py-4 text-center">
                        {getStatusBadge(trip.status)}
                      </td>
                      <td className="px-6 py-4 text-center text-lg">
                        {trip.passengerRating ? '⭐'.repeat(trip.passengerRating) : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};