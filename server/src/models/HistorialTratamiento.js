const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const HistorialTratamiento = sequelize.define('HistorialTratamiento', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  cliente_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  cita_id: {
    type: DataTypes.INTEGER,
  },
  profesional_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  servicio_id: {
    type: DataTypes.INTEGER,
  },
  fecha: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  descripcion: {
    type: DataTypes.TEXT,
  },
  observaciones: {
    type: DataTypes.TEXT,
  },
  productos_usados: {
    type: DataTypes.JSON,
  },
}, {
  tableName: 'historial_tratamientos',
});

module.exports = HistorialTratamiento;
