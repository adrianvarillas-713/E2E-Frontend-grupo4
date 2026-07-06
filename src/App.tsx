
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthPage } from './pages/AuthPage';
import { PassengerDashboard } from './pages/PassengerDashboard';
import { NewTrip } from './pages/NewTrip';
import { PassengerTripDetail } from './pages/PassengerTripDetail';
import { DriverDashboard } from './pages/DriverDashboard';
import { DriverTripDetail } from './pages/DriverTripDetail';
import { TripHistory } from './pages/TripHistory';



const ProtectedRoute = ({ children, allowedRole }: { children: React.ReactNode, allowedRole: string }) => {
  const { user, loading } = useAuth();
  
  if (loading) return <div className="p-10 text-center">Cargando...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== allowedRole) return <Navigate to="/login" replace />; // Evita que un conductor entre aquí
  
  return children;
};


function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<AuthPage />} />
          
          {/* Nueva Ruta del Pasajero */}
          <Route 
            path="/passenger" 
            element={
              <ProtectedRoute allowedRole="PASSENGER">
                <PassengerDashboard />
              </ProtectedRoute>
            } 
          />
          {/* NUEVA RUTA AQUÍ */}
          <Route 
            path="/passenger/new-trip" 
            element={
              <ProtectedRoute allowedRole="PASSENGER">
                <NewTrip />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/passenger/trip/:id" 
            element={
              <ProtectedRoute allowedRole="PASSENGER">
                <PassengerTripDetail />
              </ProtectedRoute>
            } 
          />
          {/* RUTA DEL CONDUCTOR */}
       <Route 
         path="/driver" 
         element={
           <ProtectedRoute allowedRole="DRIVER">
             <DriverDashboard />
           </ProtectedRoute>
         } 
       />
       <Route 
            path="/driver/trip/:id" 
            element={
              <ProtectedRoute allowedRole="DRIVER">
                <DriverTripDetail />
              </ProtectedRoute>
            } 
          />
          {/* RUTA DE HISTORIAL (ACCESIBLE PARA AMBOS ROLES) */}
          <Route 
            path="/history" 
            element={
              <ProtectedRoute allowedRole="PASSENGER"> {/* O crea una ruta protegida genérica */}
                <TripHistory />
              </ProtectedRoute>
            } 
          />

          {/* 4. Si entran a cualquier otra ruta por ahora, los mandamos a /login */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;