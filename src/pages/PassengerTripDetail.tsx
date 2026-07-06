
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import type { Trip } from '../types';

export const PassengerTripDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>(); 
  const navigate = useNavigate();
  
  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingRating, setSubmittingRating] = useState(false);

  
  const fetchTrip = async () => {
    try {
      const response = await api.get<Trip>(`/trips/${id}`);
      setTrip(response.data);
      setError(null);
    } catch (err) {
      setError('No se pudo cargar la información del viaje.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrip(); 

    let intervalId: ReturnType<typeof setInterval>;

    // Solo hacemos polling si el viaje existe y NO está completado
    if (trip && trip.status !== 'COMPLETED') {
      intervalId = setInterval(() => {
        fetchTrip();
      }, 3000); 
    }

  
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [id, trip?.status]);

  // Función para enviar la calificación
  const handleRateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingRating(true);
    try {
      await api.post(`/trips/${id}/rate`, { rating, comment });
      // Refrescamos el viaje para que desaparezca el formulario
      fetchTrip();
    } catch (err) {
      alert('Error al enviar la calificación');
    } finally {
      setSubmittingRating(false);
    }
  };

  if (loading) return <div className="p-10 text-center">Cargando detalles del viaje...</div>;
  if (error) return <div className="p-10 text-center text-red-600">{error}</div>;
  if (!trip) return null;

  return (
    <div className="min-h-screen bg-gray-50 p-6 flex flex-col items-center">
      <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md relative">
        
        <button 
          onClick={() => navigate('/passenger')}
          className="absolute top-4 left-4 text-gray-400 hover:text-black"
        >
          ← Volver
        </button>

        <h2 className="text-2xl font-bold text-center mb-6 mt-6">Viaje #{trip.id}</h2>

        {/* Estado actual del viaje */}
        <div className="mb-6 flex justify-center">
          {trip.status === 'PENDING' && (
            <span className="bg-yellow-100 text-yellow-800 px-4 py-2 rounded-full font-bold animate-pulse">
              Buscando conductor...
            </span>
          )}
          {trip.status === 'IN_PROGRESS' && (
            <span className="bg-blue-100 text-blue-800 px-4 py-2 rounded-full font-bold">
              En camino a tu destino
            </span>
          )}
          {trip.status === 'COMPLETED' && (
            <span className="bg-green-100 text-green-800 px-4 py-2 rounded-full font-bold">
              Viaje completado
            </span>
          )}
        </div>

        {/* Detalles de direcciones */}
        <div className="bg-gray-50 p-4 rounded-lg mb-6 space-y-3">
          <div>
            <p className="text-xs text-gray-500 font-bold uppercase">Punto de Partida</p>
            <p className="text-gray-800">{trip.pickupAddress}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 font-bold uppercase">Destino</p>
            <p className="text-gray-800">{trip.dropoffAddress}</p>
          </div>
        </div>

        {/* Datos del conductor */}
        <div className="border-t pt-4">
          <h3 className="text-sm font-bold text-gray-500 uppercase mb-2">Tu Conductor</h3>
          {trip.driver ? (
            <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg border">
              <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center text-xl">
                🧑‍✈️
              </div>
              <div>
                <p className="font-bold text-gray-800">{trip.driver.firstName} {trip.driver.lastName}</p>
                <p className="text-sm text-gray-600">⭐ {trip.driver.rating.toFixed(1)}</p>
              </div>
            </div>
          ) : (
            <p className="text-gray-500 italic">Aún no asignado</p>
          )}
        </div>

        {/* Formulario de Calificación (Solo si está COMPLETED y no ha sido calificado) */}
        {trip.status === 'COMPLETED' && trip.passengerRating === null && (
          <div className="mt-8 border-t pt-6">
            <h3 className="font-bold text-lg mb-4 text-center">¿Cómo fue tu viaje?</h3>
            <form onSubmit={handleRateSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 text-center mb-2">Estrellas</label>
                <input 
                  type="range" 
                  min="1" 
                  max="5" 
                  value={rating} 
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full"
                />
                <div className="text-center text-2xl mt-1">
                  {'⭐'.repeat(rating)}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Comentario (opcional)</label>
                <textarea 
                  className="w-full border border-gray-300 rounded-md p-2 focus:border-black focus:outline-none"
                  rows={2}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="¿Todo excelente?"
                ></textarea>
              </div>
              <button 
                type="submit" 
                disabled={submittingRating}
                className="w-full bg-black text-white font-bold py-3 rounded-lg hover:bg-gray-800 transition-colors disabled:bg-gray-400"
              >
                {submittingRating ? 'Enviando...' : 'Enviar Calificación'}
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
};