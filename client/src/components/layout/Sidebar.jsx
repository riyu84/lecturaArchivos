import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const menuItems = [
  { path: '/dashboard', label: 'Dashboard', icon: '📊', roles: ['admin', 'recepcionista', 'profesional'] },
  { path: '/citas', label: 'Citas', icon: '📅', roles: ['admin', 'recepcionista', 'profesional'] },
  { path: '/clientes', label: 'Clientes', icon: '👥', roles: ['admin', 'recepcionista', 'profesional'] },
  { path: '/inventario', label: 'Inventario', icon: '📦', roles: ['admin'] },
  { path: '/facturacion', label: 'Facturación', icon: '💰', roles: ['admin', 'recepcionista'] },
  { path: '/reportes', label: 'Reportes', icon: '📈', roles: ['admin'] },
  { path: '/usuarios', label: 'Usuarios', icon: '⚙️', roles: ['admin'] },
];

export default function Sidebar() {
  const { usuario } = useAuth();

  const itemsFiltrados = menuItems.filter((item) => item.roles.includes(usuario?.rol));

  return (
    <aside className="w-64 bg-white shadow-lg min-h-screen">
      <div className="p-6">
        <h1 className="text-xl font-bold text-primary-700">Centro de Estética</h1>
        <p className="text-sm text-gray-500 mt-1">Sistema de Gestión</p>
      </div>
      <nav className="mt-2">
        {itemsFiltrados.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center px-6 py-3 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary-50 text-primary-700 border-r-4 border-primary-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`
            }
          >
            <span className="mr-3 text-lg">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
