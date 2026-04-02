const sequelize = require('../config/database');
const Usuario = require('./Usuario');
const Cliente = require('./Cliente');
const Servicio = require('./Servicio');
const Cita = require('./Cita');
const HistorialTratamiento = require('./HistorialTratamiento');
const Producto = require('./Producto');
const MovimientoInventario = require('./MovimientoInventario');
const Factura = require('./Factura');
const DetalleFactura = require('./DetalleFactura');

// Citas
Usuario.hasMany(Cita, { foreignKey: 'profesional_id', as: 'citas' });
Cliente.hasMany(Cita, { foreignKey: 'cliente_id', as: 'citas' });
Servicio.hasMany(Cita, { foreignKey: 'servicio_id', as: 'citasServicio' });
Cita.belongsTo(Usuario, { foreignKey: 'profesional_id', as: 'profesional' });
Cita.belongsTo(Cliente, { foreignKey: 'cliente_id', as: 'cliente' });
Cita.belongsTo(Servicio, { foreignKey: 'servicio_id', as: 'servicio' });

// Historial de tratamientos
Cliente.hasMany(HistorialTratamiento, { foreignKey: 'cliente_id', as: 'historial' });
HistorialTratamiento.belongsTo(Cliente, { foreignKey: 'cliente_id', as: 'cliente' });
HistorialTratamiento.belongsTo(Usuario, { foreignKey: 'profesional_id', as: 'profesional' });
HistorialTratamiento.belongsTo(Cita, { foreignKey: 'cita_id', as: 'cita' });
HistorialTratamiento.belongsTo(Servicio, { foreignKey: 'servicio_id', as: 'servicio' });

// Inventario
Producto.hasMany(MovimientoInventario, { foreignKey: 'producto_id', as: 'movimientos' });
MovimientoInventario.belongsTo(Producto, { foreignKey: 'producto_id', as: 'producto' });
MovimientoInventario.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'usuario' });

// Facturación
Cliente.hasMany(Factura, { foreignKey: 'cliente_id', as: 'facturas' });
Factura.belongsTo(Cliente, { foreignKey: 'cliente_id', as: 'cliente' });
Factura.belongsTo(Cita, { foreignKey: 'cita_id', as: 'cita' });
Factura.hasMany(DetalleFactura, { foreignKey: 'factura_id', as: 'detalles' });
DetalleFactura.belongsTo(Factura, { foreignKey: 'factura_id', as: 'factura' });
DetalleFactura.belongsTo(Servicio, { foreignKey: 'servicio_id', as: 'servicio' });
DetalleFactura.belongsTo(Producto, { foreignKey: 'producto_id', as: 'producto' });

module.exports = {
  sequelize,
  Usuario,
  Cliente,
  Servicio,
  Cita,
  HistorialTratamiento,
  Producto,
  MovimientoInventario,
  Factura,
  DetalleFactura,
};
