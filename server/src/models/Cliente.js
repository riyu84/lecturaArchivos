const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Cliente = sequelize.define('Cliente', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nombre: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  apellido: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING(100),
    validate: { isEmail: true },
  },
  telefono: {
    type: DataTypes.STRING(20),
    allowNull: false,
  },
  fecha_nacimiento: {
    type: DataTypes.DATEONLY,
  },
  direccion: {
    type: DataTypes.TEXT,
  },
  notas: {
    type: DataTypes.TEXT,
  },
  activo: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
}, {
  tableName: 'clientes',
});

module.exports = Cliente;
