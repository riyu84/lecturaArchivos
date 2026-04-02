import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import RutaProtegida from './routes/RutaProtegida';
import MainLayout from './components/layout/MainLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Citas from './pages/Citas';
import Clientes from './pages/Clientes';
import Inventario from './pages/Inventario';
import Facturacion from './pages/Facturacion';
import Usuarios from './pages/Usuarios';
import Reportes from './pages/Reportes';

export default function App() {
  const { usuario, cargando } = useAuth();

  if (cargando) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={usuario ? <Navigate to="/dashboard" /> : <Login />} />

      <Route element={<RutaProtegida />}>
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/citas" element={<Citas />} />
          <Route path="/clientes" element={<Clientes />} />

          {/* Solo admin */}
          <Route element={<RutaProtegida rolesPermitidos={['admin']} />}>
            <Route path="/inventario" element={<Inventario />} />
            <Route path="/usuarios" element={<Usuarios />} />
            <Route path="/reportes" element={<Reportes />} />
          </Route>

          {/* Admin y recepcionista */}
          <Route element={<RutaProtegida rolesPermitidos={['admin', 'recepcionista']} />}>
            <Route path="/facturacion" element={<Facturacion />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to={usuario ? '/dashboard' : '/login'} />} />
    </Routes>
  );
}
