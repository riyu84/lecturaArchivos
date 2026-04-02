import { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import toast from 'react-hot-toast';

export default function Reportes() {
  const [ingresos, setIngresos] = useState(null);
  const [serviciosPopulares, setServiciosPopulares] = useState([]);
  const [profesionales, setProfesionales] = useState([]);
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');

  const cargarReportes = async () => {
    try {
      const params = {};
      if (desde) params.desde = desde;
      if (hasta) params.hasta = hasta;

      const [ingRes, servRes, profRes] = await Promise.all([
        api.get('/reportes/ingresos', { params }),
        api.get('/reportes/servicios-populares'),
        api.get('/reportes/profesionales'),
      ]);

      setIngresos(ingRes.data.datos);
      setServiciosPopulares(servRes.data.datos);
      setProfesionales(profRes.data.datos);
    } catch (err) {
      toast.error('Error al cargar reportes');
    }
  };

  useEffect(() => { cargarReportes(); }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Reportes</h2>
        <div className="flex items-center gap-3">
          <input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm" />
          <span className="text-gray-400">a</span>
          <input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm" />
          <button onClick={cargarReportes} className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">Filtrar</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Resumen de ingresos */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="font-bold text-gray-700 mb-4">Resumen de Ingresos</h3>
          {ingresos?.totales ? (
            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg">
                <span className="text-sm text-green-700">Total Ingresos</span>
                <span className="text-2xl font-bold text-green-700">${parseFloat(ingresos.totales.total_ingresos || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg">
                <span className="text-sm text-blue-700">Facturas Pagadas</span>
                <span className="text-2xl font-bold text-blue-700">{ingresos.totales.total_facturas || 0}</span>
              </div>
              {ingresos.desglose?.length > 0 && (
                <div className="mt-4">
                  <h4 className="text-sm font-medium text-gray-600 mb-2">Desglose por día</h4>
                  <div className="space-y-1 max-h-48 overflow-y-auto">
                    {ingresos.desglose.map((d, i) => (
                      <div key={i} className="flex justify-between text-sm p-2 bg-gray-50 rounded">
                        <span>{d.dia}</span>
                        <span className="font-medium">${parseFloat(d.total_ingresos).toFixed(2)} ({d.total_facturas} fact.)</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-gray-400 text-center py-4">Sin datos</p>
          )}
        </div>

        {/* Servicios populares */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="font-bold text-gray-700 mb-4">Servicios Más Solicitados</h3>
          <div className="space-y-3">
            {serviciosPopulares.map((s, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-primary-100 text-primary-700 text-xs font-bold flex items-center justify-center">{i + 1}</span>
                  <span className="text-sm text-gray-700">{s.servicio?.nombre}</span>
                </div>
                <span className="text-sm font-medium text-gray-900">{s.total_citas} citas</span>
              </div>
            ))}
            {serviciosPopulares.length === 0 && <p className="text-gray-400 text-center py-4">Sin datos</p>}
          </div>
        </div>

        {/* Citas por profesional */}
        <div className="bg-white rounded-xl shadow-sm p-6 md:col-span-2">
          <h3 className="font-bold text-gray-700 mb-4">Citas por Profesional</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {profesionales.map((p, i) => (
              <div key={i} className="p-4 bg-gray-50 rounded-lg text-center">
                <p className="font-medium text-gray-800">{p.profesional?.nombre}</p>
                <p className="text-3xl font-bold text-primary-600 mt-2">{p.total_citas}</p>
                <p className="text-xs text-gray-500 mt-1">citas atendidas</p>
              </div>
            ))}
            {profesionales.length === 0 && <p className="text-gray-400 text-center py-4 col-span-3">Sin datos</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
