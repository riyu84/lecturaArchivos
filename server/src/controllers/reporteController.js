const { Factura, Cita, Servicio, Usuario, sequelize } = require('../models');
const { Op } = require('sequelize');
const catchAsync = require('../utils/catchAsync');

exports.ingresos = catchAsync(async (req, res) => {
  const { desde, hasta } = req.query;
  const where = { estado: 'pagada' };

  if (desde && hasta) {
    where.fecha = { [Op.between]: [new Date(desde), new Date(hasta)] };
  }

  const resultado = await Factura.findAll({
    where,
    attributes: [
      [sequelize.fn('SUM', sequelize.col('total')), 'total_ingresos'],
      [sequelize.fn('COUNT', sequelize.col('id')), 'total_facturas'],
      [sequelize.fn('DATE', sequelize.col('fecha')), 'dia'],
    ],
    group: [sequelize.fn('DATE', sequelize.col('fecha'))],
    order: [[sequelize.fn('DATE', sequelize.col('fecha')), 'DESC']],
  });

  const totales = await Factura.findOne({
    where,
    attributes: [
      [sequelize.fn('SUM', sequelize.col('total')), 'total_ingresos'],
      [sequelize.fn('COUNT', sequelize.col('id')), 'total_facturas'],
    ],
  });

  res.json({ exito: true, datos: { desglose: resultado, totales } });
});

exports.serviciosPopulares = catchAsync(async (req, res) => {
  const resultado = await Cita.findAll({
    attributes: [
      'servicio_id',
      [sequelize.fn('COUNT', sequelize.col('Cita.id')), 'total_citas'],
    ],
    include: [{ model: Servicio, as: 'servicio', attributes: ['nombre', 'precio'] }],
    where: { estado: { [Op.ne]: 'cancelada' } },
    group: ['servicio_id'],
    order: [[sequelize.fn('COUNT', sequelize.col('Cita.id')), 'DESC']],
    limit: 10,
  });

  res.json({ exito: true, datos: resultado });
});

exports.profesionales = catchAsync(async (req, res) => {
  const resultado = await Cita.findAll({
    attributes: [
      'profesional_id',
      [sequelize.fn('COUNT', sequelize.col('Cita.id')), 'total_citas'],
    ],
    include: [{ model: Usuario, as: 'profesional', attributes: ['nombre', 'email'] }],
    where: { estado: { [Op.ne]: 'cancelada' } },
    group: ['profesional_id'],
    order: [[sequelize.fn('COUNT', sequelize.col('Cita.id')), 'DESC']],
  });

  res.json({ exito: true, datos: resultado });
});
