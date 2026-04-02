import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const rolLabels = {
  admin: 'Administrador',
  recepcionista: 'Recepcionista',
  profesional: 'Profesional',
};

export default function Navbar() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="flex items-center justify-between px-6 py-3">
        <div></div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm font-medium text-gray-700">{usuario?.nombre}</p>
            <p className="text-xs text-primary-600">{rolLabels[usuario?.rol]}</p>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors"
          >
            Cerrar Sesión
          </button>
        </div>
      </div>
    </header>
  );
}
