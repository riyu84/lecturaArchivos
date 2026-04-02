const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Factura = sequelize.define('Factura', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  numero_factura: {
    type: DataTypes.STRING(20),
    unique: true,
  },
  cliente_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  cita_id: {
    type: DataTypes.INTEGER,
  },
  fecha: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
  subtotal: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  impuesto: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  total: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  estado: {
    type: DataTypes.ENUM('pendiente', 'pagada', 'anulada'),
    defaultValue: 'pendiente',
  },
  metodo_pago: {
    type: DataTypes.ENUM('efectivo', 'tarjeta', 'transferencia'),
  },
  notas: {
    type: DataTypes.TEXT,
  },
}, {
  tableName: 'facturas',
  hooks: {
    beforeCreate: async (factura) => {
      const { Factura: FacturaModel } = require('./index');
      const ultima = await FacturaModel.findOne({ order: [['id', 'DESC']] });
      const siguiente = ultima ? ultima.id + 1 : 1;
      factura.numero_factura = `FAC-${String(siguiente).padStart(6, '0')}`;
    },
  },
});

module.exports = Factura;
