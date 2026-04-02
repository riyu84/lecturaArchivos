import { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import toast from 'react-hot-toast';

const estadoColors = {
  pendiente: 'bg-yellow-100 text-yellow-700',
  pagada: 'bg-green-100 text-green-700',
  anulada: 'bg-red-100 text-red-700',
};

export default function Facturacion() {
  const [facturas, setFacturas] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [productos, setProductos] = useState([]);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [detalle, setDetalle] = useState(null);
  const [form, setForm] = useState({ cliente_id: '', metodo_pago: '', notas: '' });
  const [lineas, setLineas] = useState([]);

  const cargarFacturas = async () => {
    try {
      const res = await api.get('/facturas');
      setFacturas(res.data.datos);
    } catch (err) {
      toast.error('Error al cargar facturas');
    }
  };

  const cargarDatos = async () => {
    try {
      const [cliRes, servRes, prodRes] = await Promise.all([
        api.get('/clientes'),
        api.get('/servicios'),
        api.get('/productos'),
      ]);
      setClientes(cliRes.data.datos);
      setServicios(servRes.data.datos);
      setProductos(prodRes.data.datos);
    } catch (err) { /* ignore */ }
  };

  useEffect(() => { cargarFacturas(); cargarDatos(); }, []);

  const agregarLinea = () => {
    setLineas([...lineas, { tipo: 'servicio', servicio_id: '', producto_id: '', descripcion: '', cantidad: 1, precio_unitario: 0 }]);
  };

  const actualizarLinea = (index, campo, valor) => {
    const nuevas = [...lineas];
    nuevas[index][campo] = valor;

    // Auto-completar precio
    if (campo === 'servicio_id' && valor) {
      const serv = servicios.find((s) => s.id === parseInt(valor));
      if (serv) {
        nuevas[index].descripcion = serv.nombre;
        nuevas[index].precio_unitario = parseFloat(serv.precio);
        nuevas[index].tipo = 'servicio';
      }
    }
    if (campo === 'producto_id' && valor) {
      const prod = productos.find((p) => p.id === parseInt(valor));
      if (prod) {
        nuevas[index].descripcion = prod.nombre;
        nuevas[index].precio_unitario = parseFloat(prod.precio_venta || 0);
        nuevas[index].tipo = 'producto';
      }
    }

    setLineas(nuevas);
  };

  const eliminarLinea = (index) => {
    setLineas(lineas.filter((_, i) => i !== index));
  };

  const subtotal = lineas.reduce((sum, l) => sum + (l.cantidad * l.precio_unitario), 0);
  const impuesto = subtotal * 0.16;
  const total = subtotal + impuesto;

  const crearFactura = async (e) => {
    e.preventDefault();
    if (lineas.length === 0) {
      toast.error('Agrega al menos un item');
      return;
    }
    try {
      await api.post('/facturas', { ...form, detalles: lineas });
      toast.success('Factura creada');
      setMostrarModal(false);
      setForm({ cliente_id: '', metodo_pago: '', notas: '' });
      setLineas([]);
      cargarFacturas();
    } catch (err) {
      toast.error(err.response?.data?.mensaje || 'Error');
    }
  };

  const verDetalle = async (id) => {
    try {
      const res = await api.get(`/facturas/${id}`);
      setDetalle(res.data.datos);
    } catch (err) {
      toast.error('Error al cargar detalle');
    }
  };

  const cambiarEstado = async (id, estado) => {
    try {
      await api.patch(`/facturas/${id}/estado`, { estado });
      toast.success(`Factura ${estado}`);
      cargarFacturas();
      if (detalle?.id === id) verDetalle(id);
    } catch (err) {
      toast.error('Error');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Facturación</h2>
        <button onClick={() => setMostrarModal(true)}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">
          + Nueva Factura
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">N. Factura</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {facturas.map((f) => (
                <tr key={f.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => verDetalle(f.id)}>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{f.numero_factura}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{f.cliente?.nombre} {f.cliente?.apellido}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{new Date(f.fecha).toLocaleDateString('es')}</td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">${parseFloat(f.total).toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${estadoColors[f.estado]}`}>{f.estado}</span>
                  </td>
                  <td className="px-6 py-4">
                    {f.estado === 'pendiente' && (
                      <button onClick={(e) => { e.stopPropagation(); cambiarEstado(f.id, 'pagada'); }}
                        className="text-green-600 hover:text-green-800 text-xs font-medium mr-2">Marcar Pagada</button>
                    )}
                    {f.estado !== 'anulada' && (
                      <button onClick={(e) => { e.stopPropagation(); cambiarEstado(f.id, 'anulada'); }}
                        className="text-red-600 hover:text-red-800 text-xs font-medium">Anular</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Detalle factura */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          {detalle ? (
            <div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">{detalle.numero_factura}</h3>
              <p className="text-sm text-gray-500 mb-4">{detalle.cliente?.nombre} {detalle.cliente?.apellido}</p>
              <div className="space-y-2 mb-4">
                {detalle.detalles?.map((d) => (
                  <div key={d.id} className="flex justify-between text-sm p-2 bg-gray-50 rounded">
                    <span>{d.descripcion} x{d.cantidad}</span>
                    <span className="font-medium">${parseFloat(d.subtotal).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t pt-3 space-y-1 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Subtotal:</span><span>${parseFloat(detalle.subtotal).toFixed(2)}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">IVA (16%):</span><span>${parseFloat(detalle.impuesto).toFixed(2)}</span></div>
                <div className="flex justify-between font-bold text-lg"><span>Total:</span><span>${parseFloat(detalle.total).toFixed(2)}</span></div>
              </div>
            </div>
          ) : (
            <p className="text-gray-400 text-center py-8">Selecciona una factura para ver el detalle</p>
          )}
        </div>
      </div>

      {/* Modal nueva factura */}
      {mostrarModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold mb-4">Nueva Factura</h3>
            <form onSubmit={crearFactura} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cliente</label>
                  <select value={form.cliente_id} onChange={(e) => setForm({ ...form, cliente_id: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" required>
                    <option value="">Seleccionar</option>
                    {clientes.map((c) => <option key={c.id} value={c.id}>{c.nombre} {c.apellido}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Método de Pago</label>
                  <select value={form.metodo_pago} onChange={(e) => setForm({ ...form, metodo_pago: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                    <option value="">Sin pagar aún</option>
                    <option value="efectivo">Efectivo</option>
                    <option value="tarjeta">Tarjeta</option>
                    <option value="transferencia">Transferencia</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">Items</label>
                  <button type="button" onClick={agregarLinea} className="text-sm text-primary-600 hover:text-primary-700 font-medium">+ Agregar Item</button>
                </div>
                {lineas.map((l, i) => (
                  <div key={i} className="flex gap-2 mb-2 items-end">
                    <div className="flex-1">
                      <select onChange={(e) => actualizarLinea(i, l.tipo === 'producto' ? 'producto_id' : 'servicio_id', e.target.value)} className="w-full border border-gray-300 rounded px-2 py-1 text-xs">
                        <option value="">Seleccionar</option>
                        <optgroup label="Servicios">
                          {servicios.map((s) => <option key={`s-${s.id}`} value={s.id} onClick={() => actualizarLinea(i, 'servicio_id', s.id)}>{s.nombre} - ${s.precio}</option>)}
                        </optgroup>
                        <optgroup label="Productos">
                          {productos.map((p) => <option key={`p-${p.id}`} value={p.id} onClick={() => actualizarLinea(i, 'producto_id', p.id)}>{p.nombre} - ${p.precio_venta}</option>)}
                        </optgroup>
                      </select>
                    </div>
                    <input type="number" min="1" value={l.cantidad} onChange={(e) => actualizarLinea(i, 'cantidad', parseInt(e.target.value))} className="w-16 border border-gray-300 rounded px-2 py-1 text-xs" />
                    <input type="number" step="0.01" value={l.precio_unitario} onChange={(e) => actualizarLinea(i, 'precio_unitario', parseFloat(e.target.value))} className="w-24 border border-gray-300 rounded px-2 py-1 text-xs" />
                    <span className="text-xs font-medium w-20 text-right">${(l.cantidad * l.precio_unitario).toFixed(2)}</span>
                    <button type="button" onClick={() => eliminarLinea(i)} className="text-red-500 text-xs">X</button>
                  </div>
                ))}
              </div>

              <div className="bg-gray-50 p-3 rounded-lg text-sm">
                <div className="flex justify-between"><span>Subtotal:</span><span>${subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between"><span>IVA (16%):</span><span>${impuesto.toFixed(2)}</span></div>
                <div className="flex justify-between font-bold text-lg"><span>Total:</span><span>${total.toFixed(2)}</span></div>
              </div>

              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setMostrarModal(false)} className="px-4 py-2 border border-gray-300 rounded-lg text-sm">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">Crear Factura</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
