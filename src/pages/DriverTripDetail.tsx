
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import type { Trip } from '../types';

export const DriverTripDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [completing, setCompleting] = useState(false);

 
  useEffect(() => {
    const fetchTrip = async () => {
      try {
        const response = await api.get<Trip>(`/trips/${id}`);
        setTrip(response.data);
      } catch (err) {
        setError('No se pudo cargar la información del viaje.');
      } finally {
        setLoading(false);
      }
    };
    fetchTrip();
  }, [id]);


  const handleCompleteTrip = async () => {
    setCompleting(true);
    try {
      await api.patch(`/trips/${id}/complete`);
      alert('¡Viaje completado con éxito!');
      navigate('/driver'); 
    } catch (err) {
      alert('Hubo un error al completar el viaje.');
      setCompleting(false);
    }
  };

  if (loading) return <div className="p-10 text-center">Cargando ruta...</div>;
  if (error) return <div className="p-10 text-center text-red-600">{error}</div>;
  if (!trip) return null;

  return (
    <div className="min-h-screen bg-gray-900 p-6 flex flex-col items-center">
      <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md relative mt-10">
        
        <h2 className="text-2xl font-bold text-center mb-6 mt-2">Navegación - Viaje #{trip.id}</h2>

        {/* Estado actual */}
        <div className="mb-6 flex justify-center">
          <span className="bg-blue-100 text-blue-800 px-4 py-2 rounded-full font-bold animate-pulse">
            En Curso
          </span>
        </div>

        {/* Datos del Pasajero */}
        <div className="border border-gray-200 rounded-lg p-4 mb-6 bg-gray-50 flex items-center gap-4">
          <div className="w-14 h-14 bg-blue-200 rounded-full flex items-center justify-center text-2xl">
            🧑
          </div>
          <div>
            <p className="text-xs text-gray-500 font-bold uppercase">Pasajero a bordo</p>
            <p className="font-bold text-lg text-gray-800">{trip.passenger.firstName} {trip.passenger.lastName}</p>
          </div>
        </div>

        {/* Ruta */}
        <div className="space-y-4 mb-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-300 before:to-transparent">
          <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
            <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-slate-300 group-[.is-active]:bg-black text-white group-[.is-active]:text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
              A
            </div>
            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded border border-slate-200 shadow-sm bg-white">
              <p className="text-xs text-gray-500 font-bold">RECOGER EN</p>
              <p className="text-gray-800 font-medium">{trip.pickupAddress}</p>
            </div>
          </div>
          
          <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
            <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-slate-300 group-[.is-active]:bg-green-500 text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
              B
            </div>
            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded border border-slate-200 shadow-sm bg-white">
              <p className="text-xs text-gray-500 font-bold">DEJAR EN</p>
              <p className="text-gray-800 font-medium">{trip.dropoffAddress}</p>
            </div>
          </div>
        </div>

        {/* Botón de Finalizar Viaje */}
        {trip.status === 'IN_PROGRESS' && (
          <button
            onClick={handleCompleteTrip}
            disabled={completing}
            className="w-full bg-black text-white font-bold py-4 rounded-xl shadow-lg hover:bg-gray-800 transition-colors disabled:bg-gray-400"
          >
            {completing ? 'Procesando...' : 'Marcar como Completado'}
          </button>
        )}

      </div>
    </div>
  );
};