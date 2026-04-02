const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DetalleFactura = sequelize.define('DetalleFactura', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  factura_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  tipo: {
    type: DataTypes.ENUM('servicio', 'producto'),
  },
  servicio_id: {
    type: DataTypes.INTEGER,
  },
  producto_id: {
    type: DataTypes.INTEGER,
  },
  descripcion: {
    type: DataTypes.STRING(255),
  },
  cantidad: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
  },
  precio_unitario: {
    type: DataTypes.DECIMAL(10, 2),
  },
  subtotal: {
    type: DataTypes.DECIMAL(10, 2),
  },
}, {
  tableName: 'detalle_facturas',
});

module.exports = DetalleFactura;
