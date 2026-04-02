const autorizar = (...rolesPermitidos) => {
  return (req, res, next) => {
    if (!rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({ exito: false, mensaje: 'No tiene permisos para esta acción' });
    }
    next();
  };
};

module.exports = autorizar;
