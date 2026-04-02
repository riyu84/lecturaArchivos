const manejoErrores = (err, req, res, next) => {
  console.error('Error:', err);

  if (err.name === 'SequelizeValidationError') {
    const errores = err.errors.map((e) => ({ campo: e.path, mensaje: e.message }));
    return res.status(400).json({ exito: false, mensaje: 'Error de validación', errores });
  }

  if (err.name === 'SequelizeUniqueConstraintError') {
    const campo = err.errors[0]?.path || 'campo';
    return res.status(409).json({ exito: false, mensaje: `El valor de '${campo}' ya existe` });
  }

  const statusCode = err.statusCode || 500;
  const mensaje = err.statusCode ? err.message : 'Error interno del servidor';

  res.status(statusCode).json({
    exito: false,
    mensaje,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = manejoErrores;
