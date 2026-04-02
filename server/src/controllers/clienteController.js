const { Cliente, HistorialTratamiento, Usuario, Servicio, Cita } = require('../models');
const { Op } = require('sequelize');
const catchAsync = require('../utils/catchAsync');

exports.listar = catchAsync(async (req, res) => {
  const { buscar, pagina = 1, limite = 20 } = req.query;
  const where = { activo: true };

  if (buscar) {
    where[Op.or] = [
      { nombre: { [Op.like]: `%${buscar}%` } },
      { apellido: { [Op.like]: `%${buscar}%` } },
      { telefono: { [Op.like]: `%${buscar}%` } },
      { email: { [Op.like]: `%${buscar}%` } },
    ];
  }

  const offset = (pagina - 1) * limite;
  const { count, rows } = await Cliente.findAndCountAll({
    where,
    order: [['nombre', 'ASC']],
    limit: parseInt(limite),
    offset: parseInt(offset),
  });

  res.json({
    exito: true,
    datos: rows,
    paginacion: {
      total: count,
      pagina: parseInt(pagina),
      limite: parseInt(limite),
      totalPaginas: Math.ceil(count / limite),
    },
  });
});

exports.obtener = catchAsync(async (req, res) => {
  const cliente = await Cliente.findByPk(req.params.id, {
    include: [
      {
        model: HistorialTratamiento,
        as: 'historial',
        include: [
          { model: Usuario, as: 'profesional', attributes: ['id', 'nombre'] },
          { model: Servicio, as: 'servicio', attributes: ['id', 'nombre'] },
        ],
        order: [['fecha', 'DESC']],
      },
    ],
  });

  if (!cliente) {
    return res.status(404).json({ exito: false, mensaje: 'Cliente no encontrado' });
  }

  res.json({ exito: true, datos: cliente });
});

exports.crear = catchAsync(async (req, res) => {
  const { nombre, apellido, email, telefono, fecha_nacimiento, direccion, notas } = req.body;

  if (!nombre || !apellido || !telefono) {
    return res.status(400).json({ exito: false, mensaje: 'Nombre, apellido y teléfono son requeridos' });
  }

  const cliente = await Cliente.create({ nombre, apellido, email, telefono, fecha_nacimiento, direccion, notas });
  res.status(201).json({ exito: true, datos: cliente, mensaje: 'Cliente creado exitosamente' });
});

exports.actualizar = catchAsync(async (req, res) => {
  const cliente = await Cliente.findByPk(req.params.id);
  if (!cliente) {
    return res.status(404).json({ exito: false, mensaje: 'Cliente no encontrado' });
  }

  await cliente.update(req.body);
  res.json({ exito: true, datos: cliente, mensaje: 'Cliente actualizado exitosamente' });
});
