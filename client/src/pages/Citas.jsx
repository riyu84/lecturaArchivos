import { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const estadoColors = {
  programada: 'bg-blue-100 text-blue-700',
  confirmada: 'bg-green-100 text-green-700',
  en_curso: 'bg-yellow-100 text-yellow-700',
  completada: 'bg-gray-100 text-gray-700',
  cancelada: 'bg-red-100 text-red-700',
  no_asistio: 'bg-orange-100 text-orange-700',
};

export default function Citas() {
  const { usuario } = useAuth();
  const [citas, setCitas] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [profesionales, setProfesionales] = useState([]);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [filtroFecha, setFiltroFecha] = useState(new Date().toISOString().split('T')[0]);
  const [form, setForm] = useState({ cliente_id: '', profesional_id: '', servicio_id: '', fecha_hora: '', notas: '' });

  const cargarCitas = async () => {
    try {
      const params = {};
      if (filtroFecha) params.fecha = filtroFecha;
      const res = await api.get('/citas', { params });
      setCitas(res.data.datos);
    } catch (err) {
      toast.error('Error al cargar citas');
    }
  };

  const cargarDatos = async () => {
    try {
      const [cliRes, servRes] = await Promise.all([
        api.get('/clientes'),
        api.get('/servicios'),
      ]);
      setClientes(cliRes.data.datos);
      setServicios(servRes.data.datos);
      if (usuario.rol === 'admin') {
        const usrRes = await api.get('/usuarios');
        setProfesionales(usrRes.data.datos.filter((u) => u.rol === 'profesional'));
      }
    } catch (err) {
      // ignore
    }
  };

  useEffect(() => { cargarCitas(); }, [filtroFecha]);
  useEffect(() => { cargarDatos(); }, []);

  const crearCita = async (e) => {
    e.preventDefault();
    try {
      await api.post('/citas', form);
      toast.success('Cita creada exitosamente');
      setMostrarModal(false);
      setForm({ cliente_id: '', profesional_id: '', servicio_id: '', fecha_hora: '', notas: '' });
      cargarCitas();
    } catch (err) {
      toast.error(err.response?.data?.mensaje || 'Error al crear cita');
    }
  };

  const cambiarEstado = async (id, estado) => {
    try {
      await api.patch(`/citas/${id}/estado`, { estado });
      toast.success(`Estado cambiado a ${estado}`);
      cargarCitas();
    } catch (err) {
      toast.error('Error al cambiar estado');
    }
  };

  const puedeCrear = ['admin', 'recepcionista'].includes(usuario?.rol);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Gestión de Citas</h2>
        <div className="flex items-center gap-4">
          <input
            type="date"
            value={filtroFecha}
            onChange={(e) => setFiltroFecha(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          />
          {puedeCrear && (
            <button
              onClick={() => setMostrarModal(true)}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700"
            >
              + Nueva Cita
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hora</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Servicio</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Profesional</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {citas.length === 0 ? (
              <tr><td colSpan="6" className="px-6 py-8 text-center text-gray-400">No hay citas para esta fecha</td></tr>
            ) : citas.map((cita) => (
              <tr key={cita.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                  {new Date(cita.fecha_hora).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  {cita.cliente?.nombre} {cita.cliente?.apellido}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">{cita.servicio?.nombre}</td>
                <td className="px-6 py-4 text-sm text-gray-700">{cita.profesional?.nombre}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${estadoColors[cita.estado]}`}>
                    {cita.estado}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <select
                    value={cita.estado}
                    onChange={(e) => cambiarEstado(cita.id, e.target.value)}
                    className="text-xs border border-gray-300 rounded px-2 py-1"
                  >
                    <option value="programada">Programada</option>
                    <option value="confirmada">Confirmada</option>
                    <option value="en_curso">En Curso</option>
                    <option value="completada">Completada</option>
                    <option value="cancelada">Cancelada</option>
                    <option value="no_asistio">No Asistió</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal nueva cita */}
      {mostrarModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg">
            <h3 className="text-lg font-bold mb-4">Nueva Cita</h3>
            <form onSubmit={crearCita} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Cliente</label>
                <select value={form.cliente_id} onChange={(e) => setForm({ ...form, cliente_id: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" required>
                  <option value="">Seleccionar cliente</option>
                  {clientes.map((c) => <option key={c.id} value={c.id}>{c.nombre} {c.apellido}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Servicio</label>
                <select value={form.servicio_id} onChange={(e) => setForm({ ...form, servicio_id: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" required>
                  <option value="">Seleccionar servicio</option>
                  {servicios.map((s) => <option key={s.id} value={s.id}>{s.nombre} - ${s.precio}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Profesional</label>
                <select value={form.profesional_id} onChange={(e) => setForm({ ...form, profesional_id: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" required>
                  <option value="">Seleccionar profesional</option>
                  {profesionales.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fecha y Hora</label>
                <input type="datetime-local" value={form.fecha_hora} onChange={(e) => setForm({ ...form, fecha_hora: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notas</label>
                <textarea value={form.notas} onChange={(e) => setForm({ ...form, notas: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" rows="2" />
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setMostrarModal(false)} className="px-4 py-2 border border-gray-300 rounded-lg text-sm">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">Crear Cita</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
