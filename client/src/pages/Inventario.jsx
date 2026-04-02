import { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import toast from 'react-hot-toast';

export default function Inventario() {
  const [productos, setProductos] = useState([]);
  const [alertas, setAlertas] = useState([]);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [mostrarMovimiento, setMostrarMovimiento] = useState(null);
  const [editando, setEditando] = useState(null);
  const [buscar, setBuscar] = useState('');
  const [form, setForm] = useState({ nombre: '', descripcion: '', marca: '', precio_compra: '', precio_venta: '', stock_actual: 0, stock_minimo: 5 });
  const [movForm, setMovForm] = useState({ tipo: 'entrada', cantidad: '', motivo: '' });

  const cargarProductos = async () => {
    try {
      const [prodRes, alertRes] = await Promise.all([
        api.get('/productos', { params: { buscar } }),
        api.get('/productos/alertas'),
      ]);
      setProductos(prodRes.data.datos);
      setAlertas(alertRes.data.datos);
    } catch (err) {
      toast.error('Error al cargar productos');
    }
  };

  useEffect(() => { cargarProductos(); }, [buscar]);

  const guardarProducto = async (e) => {
    e.preventDefault();
    try {
      if (editando) {
        await api.put(`/productos/${editando}`, form);
        toast.success('Producto actualizado');
      } else {
        await api.post('/productos', form);
        toast.success('Producto creado');
      }
      setMostrarModal(false);
      setEditando(null);
      setForm({ nombre: '', descripcion: '', marca: '', precio_compra: '', precio_venta: '', stock_actual: 0, stock_minimo: 5 });
      cargarProductos();
    } catch (err) {
      toast.error(err.response?.data?.mensaje || 'Error');
    }
  };

  const registrarMovimiento = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/productos/${mostrarMovimiento}/movimiento`, {
        ...movForm,
        cantidad: parseInt(movForm.cantidad),
      });
      toast.success('Movimiento registrado');
      setMostrarMovimiento(null);
      setMovForm({ tipo: 'entrada', cantidad: '', motivo: '' });
      cargarProductos();
    } catch (err) {
      toast.error(err.response?.data?.mensaje || 'Error');
    }
  };

  const editarProducto = (p) => {
    setEditando(p.id);
    setForm({
      nombre: p.nombre, descripcion: p.descripcion || '', marca: p.marca || '',
      precio_compra: p.precio_compra || '', precio_venta: p.precio_venta || '',
      stock_actual: p.stock_actual, stock_minimo: p.stock_minimo,
    });
    setMostrarModal(true);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Inventario</h2>
        <div className="flex items-center gap-4">
          <input type="text" placeholder="Buscar productos..." value={buscar} onChange={(e) => setBuscar(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm w-64" />
          <button onClick={() => { setEditando(null); setForm({ nombre: '', descripcion: '', marca: '', precio_compra: '', precio_venta: '', stock_actual: 0, stock_minimo: 5 }); setMostrarModal(true); }}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">
            + Nuevo Producto
          </button>
        </div>
      </div>

      {/* Alertas de stock bajo */}
      {alertas.length > 0 && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
          <h3 className="font-medium text-red-700 mb-2">Alerta: Stock Bajo ({alertas.length} productos)</h3>
          <div className="flex flex-wrap gap-2">
            {alertas.map((a) => (
              <span key={a.id} className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">
                {a.nombre}: {a.stock_actual} unidades
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Producto</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Marca</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">P. Compra</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">P. Venta</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {productos.map((p) => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{p.nombre}</td>
                <td className="px-6 py-4 text-sm text-gray-700">{p.marca || '-'}</td>
                <td className="px-6 py-4 text-sm text-gray-700">${p.precio_compra || '-'}</td>
                <td className="px-6 py-4 text-sm text-gray-700">${p.precio_venta || '-'}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${p.stock_actual <= p.stock_minimo ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                    {p.stock_actual}
                  </span>
                </td>
                <td className="px-6 py-4 flex gap-2">
                  <button onClick={() => setMostrarMovimiento(p.id)} className="text-blue-600 hover:text-blue-800 text-sm">Movimiento</button>
                  <button onClick={() => editarProducto(p)} className="text-primary-600 hover:text-primary-800 text-sm">Editar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal producto */}
      {mostrarModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg">
            <h3 className="text-lg font-bold mb-4">{editando ? 'Editar Producto' : 'Nuevo Producto'}</h3>
            <form onSubmit={guardarProducto} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                <input type="text" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Marca</label>
                  <input type="text" value={form.marca} onChange={(e) => setForm({ ...form, marca: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                  <input type="text" value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Precio Compra</label>
                  <input type="number" step="0.01" value={form.precio_compra} onChange={(e) => setForm({ ...form, precio_compra: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Precio Venta</label>
                  <input type="number" step="0.01" value={form.precio_venta} onChange={(e) => setForm({ ...form, precio_venta: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Stock Inicial</label>
                  <input type="number" value={form.stock_actual} onChange={(e) => setForm({ ...form, stock_actual: parseInt(e.target.value) })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Stock Mínimo</label>
                  <input type="number" value={form.stock_minimo} onChange={(e) => setForm({ ...form, stock_minimo: parseInt(e.target.value) })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setMostrarModal(false)} className="px-4 py-2 border border-gray-300 rounded-lg text-sm">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">{editando ? 'Actualizar' : 'Crear'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal movimiento */}
      {mostrarMovimiento && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold mb-4">Registrar Movimiento</h3>
            <form onSubmit={registrarMovimiento} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
                <select value={movForm.tipo} onChange={(e) => setMovForm({ ...movForm, tipo: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                  <option value="entrada">Entrada</option>
                  <option value="salida">Salida</option>
                  <option value="ajuste">Ajuste</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Cantidad</label>
                <input type="number" min="1" value={movForm.cantidad} onChange={(e) => setMovForm({ ...movForm, cantidad: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Motivo</label>
                <input type="text" value={movForm.motivo} onChange={(e) => setMovForm({ ...movForm, motivo: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setMostrarMovimiento(null)} className="px-4 py-2 border border-gray-300 rounded-lg text-sm">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">Registrar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
