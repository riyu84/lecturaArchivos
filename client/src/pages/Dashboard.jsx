import { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    citasHoy: 0,
    totalClientes: 0,
    alertasStock: 0,
    facturasPendientes: 0,
  });
  const [citasProximas, setCitasProximas] = useState([]);

  useEffect(() => {
    const cargar = async () => {
      try {
        const hoy = new Date().toISOString().split('T')[0];

        const [citasRes, clientesRes] = await Promise.all([
          api.get('/citas', { params: { fecha: hoy, limite: 5 } }),
          api.get('/clientes', { params: { limite: 1 } }),
        ]);

        setCitasProximas(citasRes.data.datos);
        const citasHoy = citasRes.data.paginacion?.total || citasRes.data.datos.length;
        const totalClientes = clientesRes.data.paginacion?.total || 0;

        let alertasStock = 0;
        let facturasPendientes = 0;

        if (usuario.rol === 'admin') {
          try {
            const [alertasRes, facturasRes] = await Promise.all([
              api.get('/productos/alertas'),
              api.get('/facturas', { params: { estado: 'pendiente', limite: 1 } }),
            ]);
            alertasStock = alertasRes.data.datos.length;
            facturasPendientes = facturasRes.data.paginacion?.total || 0;
          } catch (e) { /* ignore */ }
        }

        setStats({ citasHoy, totalClientes, alertasStock, facturasPendientes });
      } catch (err) {
        // ignore
      }
    };

    cargar();
  }, [usuario]);

  const cards = [
    { label: 'Citas Hoy', value: stats.citasHoy, color: 'bg-blue-500', link: '/citas' },
    { label: 'Total Clientes', value: stats.totalClientes, color: 'bg-green-500', link: '/clientes' },
    ...(usuario?.rol === 'admin' ? [
      { label: 'Alertas Stock', value: stats.alertasStock, color: stats.alertasStock > 0 ? 'bg-red-500' : 'bg-gray-400', link: '/inventario' },
      { label: 'Facturas Pendientes', value: stats.facturasPendientes, color: 'bg-yellow-500', link: '/facturacion' },
    ] : []),
  ];

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-800">Bienvenido, {usuario?.nombre}</h2>
        <p className="text-gray-500 mt-1">Resumen del día - {new Date().toLocaleDateString('es', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>

      {/* Cards de estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {cards.map((card) => (
          <div
            key={card.label}
            onClick={() => navigate(card.link)}
            className="bg-white rounded-xl shadow-sm p-6 cursor-pointer hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{card.label}</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">{card.value}</p>
              </div>
              <div className={`w-12 h-12 ${card.color} rounded-xl flex items-center justify-center`}>
                <span className="text-white text-xl">
                  {card.label === 'Citas Hoy' && '📅'}
                  {card.label === 'Total Clientes' && '👥'}
                  {card.label === 'Alertas Stock' && '📦'}
                  {card.label === 'Facturas Pendientes' && '💰'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Citas del día */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-700">Citas de Hoy</h3>
          <button onClick={() => navigate('/citas')} className="text-sm text-primary-600 hover:text-primary-700 font-medium">Ver todas</button>
        </div>
        {citasProximas.length === 0 ? (
          <p className="text-gray-400 text-center py-6">No hay citas programadas para hoy</p>
        ) : (
          <div className="space-y-3">
            {citasProximas.map((cita) => (
              <div key={cita.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <p className="text-lg font-bold text-primary-600">
                      {new Date(cita.fecha_hora).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{cita.cliente?.nombre} {cita.cliente?.apellido}</p>
                    <p className="text-sm text-gray-500">{cita.servicio?.nombre} - {cita.profesional?.nombre}</p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  cita.estado === 'programada' ? 'bg-blue-100 text-blue-700' :
                  cita.estado === 'confirmada' ? 'bg-green-100 text-green-700' :
                  cita.estado === 'en_curso' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {cita.estado}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
