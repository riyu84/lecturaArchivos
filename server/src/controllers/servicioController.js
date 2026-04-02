const { Servicio } = require('../models');
const catchAsync = require('../utils/catchAsync');

exports.listar = catchAsync(async (req, res) => {
  const servicios = await Servicio.findAll({
    where: { activo: true },
    order: [['nombre', 'ASC']],
  });
  res.json({ exito: true, datos: servicios });
});

exports.crear = catchAsync(async (req, res) => {
  const { nombre, descripcion, duracion_min, precio } = req.body;

  if (!nombre || !duracion_min || !precio) {
    return res.status(400).json({ exito: false, mensaje: 'Nombre, duración y precio son requeridos' });
  }

  const servicio = await Servicio.create({ nombre, descripcion, duracion_min, precio });
  res.status(201).json({ exito: true, datos: servicio, mensaje: 'Servicio creado exitosamente' });
});

exports.actualizar = catchAsync(async (req, res) => {
  const servicio = await Servicio.findByPk(req.params.id);
  if (!servicio) {
    return res.status(404).json({ exito: false, mensaje: 'Servicio no encontrado' });
  }

  await servicio.update(req.body);
  res.json({ exito: true, datos: servicio, mensaje: 'Servicio actualizado exitosamente' });
});
