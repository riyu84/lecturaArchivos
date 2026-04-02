const bcrypt = require('bcryptjs');
const { Usuario } = require('../models');
const catchAsync = require('../utils/catchAsync');

exports.listar = catchAsync(async (req, res) => {
  const usuarios = await Usuario.findAll({ order: [['nombre', 'ASC']] });
  res.json({ exito: true, datos: usuarios });
});

exports.crear = catchAsync(async (req, res) => {
  const { nombre, email, password, rol, telefono } = req.body;

  if (!nombre || !email || !password || !rol) {
    return res.status(400).json({ exito: false, mensaje: 'Nombre, email, contraseña y rol son requeridos' });
  }

  const password_hash = await bcrypt.hash(password, 10);
  const usuario = await Usuario.create({ nombre, email, password_hash, rol, telefono });

  const datos = await Usuario.findByPk(usuario.id);
  res.status(201).json({ exito: true, datos, mensaje: 'Usuario creado exitosamente' });
});

exports.actualizar = catchAsync(async (req, res) => {
  const usuario = await Usuario.findByPk(req.params.id);
  if (!usuario) {
    return res.status(404).json({ exito: false, mensaje: 'Usuario no encontrado' });
  }

  const { nombre, email, password, rol, telefono, activo } = req.body;
  const cambios = { nombre, email, rol, telefono, activo };

  if (password) {
    cambios.password_hash = await bcrypt.hash(password, 10);
  }

  await usuario.update(cambios);
  const datos = await Usuario.findByPk(usuario.id);
  res.json({ exito: true, datos, mensaje: 'Usuario actualizado exitosamente' });
});

exports.eliminar = catchAsync(async (req, res) => {
  const usuario = await Usuario.findByPk(req.params.id);
  if (!usuario) {
    return res.status(404).json({ exito: false, mensaje: 'Usuario no encontrado' });
  }

  await usuario.update({ activo: false });
  res.json({ exito: true, mensaje: 'Usuario desactivado exitosamente' });
});
