const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Usuario } = require('../models');
const catchAsync = require('../utils/catchAsync');

exports.login = catchAsync(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ exito: false, mensaje: 'Email y contraseña son requeridos' });
  }

  const usuario = await Usuario.scope('conPassword').findOne({ where: { email } });

  if (!usuario || !usuario.activo) {
    return res.status(401).json({ exito: false, mensaje: 'Credenciales inválidas' });
  }

  const passwordValido = await bcrypt.compare(password, usuario.password_hash);
  if (!passwordValido) {
    return res.status(401).json({ exito: false, mensaje: 'Credenciales inválidas' });
  }

  const token = jwt.sign(
    { id: usuario.id, email: usuario.email, rol: usuario.rol },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRA_EN || '8h' }
  );

  res.json({
    exito: true,
    datos: {
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
      },
    },
    mensaje: 'Inicio de sesión exitoso',
  });
});

exports.perfil = catchAsync(async (req, res) => {
  res.json({ exito: true, datos: req.usuario });
});
