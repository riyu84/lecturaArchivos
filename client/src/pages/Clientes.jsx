import { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Clientes() {
  const { usuario } = useAuth();
  const [clientes, setClientes] = useState([]);
  const [buscar, setBuscar] = useState('');
  const [mostrarModal, setMostrarModal] = useState(false);
  const [clienteDetalle, setClienteDetalle] = useState(null);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState({ nombre: '', apellido: '', email: '', telefono: '', fecha_nacimiento: '', direccion: '', notas: '' });

  const cargarClientes = async () => {
    try {
      const res = await api.get('/clientes', { params: { buscar } });
      setClientes(res.data.datos);
    } catch (err) {
      toast.error('Error al cargar clientes');
    }
  };

  useEffect(() => { cargarClientes(); }, [buscar]);

  const verDetalle = async (id) => {
    try {
      const res = await api.get(`/clientes/${id}`);
      setClienteDetalle(res.data.datos);
    } catch (err) {
      toast.error('Error al cargar detalle');
    }
  };

  const guardarCliente = async (e) => {
    e.preventDefault();
    try {
      if (editando) {
        await api.put(`/clientes/${editando}`, form);
        toast.success('Cliente actualizado');
      } else {
        await api.post('/clientes', form);
        toast.success('Cliente creado exitosamente');
      }
      setMostrarModal(false);
      setEditando(null);
      setForm({ nombre: '', apellido: '', email: '', telefono: '', fecha_nacimiento: '', direccion: '', notas: '' });
      cargarClientes();
    } catch (err) {
      toast.error(err.response?.data?.mensaje || 'Error al guardar cliente');
    }
  };

  const editarCliente = (cliente) => {
    setEditando(cliente.id);
    setForm({
      nombre: cliente.nombre,
      apellido: cliente.apellido,
      email: cliente.email || '',
      telefono: cliente.telefono,
      fecha_nacimiento: cliente.fecha_nacimiento || '',
      direccion: cliente.direccion || '',
      notas: cliente.notas || '',
    });
    setMostrarModal(true);
  };

  const puedeEditar = ['admin', 'recepcionista'].includes(usuario?.rol);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Clientes</h2>
        <div className="flex items-center gap-4">
          <input
            type="text"
            placeholder="Buscar clientes..."
            value={buscar}
            onChange={(e) => setBuscar(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm w-64"
          />
          {puedeEditar && (
            <button onClick={() => { setEditando(null); setForm({ nombre: '', apellido: '', email: '', telefono: '', fecha_nacimiento: '', direccion: '', notas: '' }); setMostrarModal(true); }}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">
              + Nuevo Cliente
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Lista de clientes */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Teléfono</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {clientes.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => verDetalle(c.id)}>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{c.nombre} {c.apellido}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{c.telefono}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{c.email || '-'}</td>
                  <td className="px-6 py-4">
                    {puedeEditar && (
                      <button onClick={(e) => { e.stopPropagation(); editarCliente(c); }}
                        className="text-primary-600 hover:text-primary-800 text-sm font-medium">
                        Editar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Panel de detalle */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          {clienteDetalle ? (
            <div>
              <h3 className="text-lg font-bold text-gray-800 mb-4">{clienteDetalle.nombre} {clienteDetalle.apellido}</h3>
              <div className="space-y-3 text-sm">
                <p><span className="text-gray-500">Teléfono:</span> {clienteDetalle.telefono}</p>
                <p><span className="text-gray-500">Email:</span> {clienteDetalle.email || '-'}</p>
                <p><span className="text-gray-500">Dirección:</span> {clienteDetalle.direccion || '-'}</p>
                {clienteDetalle.notas && <p><span className="text-gray-500">Notas:</span> {clienteDetalle.notas}</p>}
              </div>
              {clienteDetalle.historial?.length > 0 && (
                <div className="mt-6">
                  <h4 className="font-medium text-gray-700 mb-3">Historial de Tratamientos</h4>
                  <div className="space-y-2">
                    {clienteDetalle.historial.map((h) => (
                      <div key={h.id} className="p-3 bg-gray-50 rounded-lg text-xs">
                        <p className="font-medium">{h.servicio?.nombre || 'Tratamiento'}</p>
                        <p className="text-gray-500">{new Date(h.fecha).toLocaleDateString('es')} - {h.profesional?.nombre}</p>
                        {h.descripcion && <p className="mt-1 text-gray-600">{h.descripcion}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-gray-400 text-center py-8">Selecciona un cliente para ver su ficha</p>
          )}
        </div>
      </div>

      {/* Modal */}
      {mostrarModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg">
            <h3 className="text-lg font-bold mb-4">{editando ? 'Editar Cliente' : 'Nuevo Cliente'}</h3>
            <form onSubmit={guardarCliente} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                  <input type="text" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Apellido</label>
                  <input type="text" value={form.apellido} onChange={(e) => setForm({ ...form, apellido: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
                  <input type="text" value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Nacimiento</label>
                <input type="date" value={form.fecha_nacimiento} onChange={(e) => setForm({ ...form, fecha_nacimiento: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Dirección</label>
                <input type="text" value={form.direccion} onChange={(e) => setForm({ ...form, direccion: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notas (alergias, preferencias)</label>
                <textarea value={form.notas} onChange={(e) => setForm({ ...form, notas: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" rows="2" />
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setMostrarModal(false)} className="px-4 py-2 border border-gray-300 rounded-lg text-sm">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">
                  {editando ? 'Actualizar' : 'Crear Cliente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
