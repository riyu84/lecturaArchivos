const { Cita, Cliente, Usuario, Servicio, HistorialTratamiento, sequelize } = require('../models');
const { Op } = require('sequelize');
const catchAsync = require('../utils/catchAsync');

exports.listar = catchAsync(async (req, res) => {
  const { fecha, profesional_id, estado, pagina = 1, limite = 20 } = req.query;
  const where = {};

  if (fecha) {
    const inicio = new Date(fecha);
    const fin = new Date(fecha);
    fin.setDate(fin.getDate() + 1);
    where.fecha_hora = { [Op.between]: [inicio, fin] };
  }

  if (profesional_id) where.profesional_id = profesional_id;
  if (estado) where.estado = estado;

  // Profesionales solo ven sus propias citas
  if (req.usuario.rol === 'profesional') {
    where.profesional_id = req.usuario.id;
  }

  const offset = (pagina - 1) * limite;
  const { count, rows } = await Cita.findAndCountAll({
    where,
    include: [
      { model: Cliente, as: 'cliente', attributes: ['id', 'nombre', 'apellido', 'telefono'] },
      { model: Usuario, as: 'profesional', attributes: ['id', 'nombre'] },
      { model: Servicio, as: 'servicio', attributes: ['id', 'nombre', 'precio'] },
    ],
    order: [['fecha_hora', 'ASC']],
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
  const cita = await Cita.findByPk(req.params.id, {
    include: [
      { model: Cliente, as: 'cliente' },
      { model: Usuario, as: 'profesional', attributes: { exclude: ['password_hash'] } },
      { model: Servicio, as: 'servicio' },
    ],
  });

  if (!cita) {
    return res.status(404).json({ exito: false, mensaje: 'Cita no encontrada' });
  }

  res.json({ exito: true, datos: cita });
});

// Validar solapamiento de citas
async function verificarSolapamiento(profesional_id, fecha_hora, duracion_min, excluirCitaId = null) {
  const inicio = new Date(fecha_hora);
  const fin = new Date(inicio.getTime() + duracion_min * 60000);

  const where = {
    profesional_id,
    estado: { [Op.notIn]: ['cancelada', 'no_asistio'] },
    [Op.and]: [
      sequelize.literal(`fecha_hora < '${fin.toISOString()}'`),
      sequelize.literal(`DATE_ADD(fecha_hora, INTERVAL duracion_min MINUTE) > '${inicio.toISOString()}'`),
    ],
  };

  if (excluirCitaId) where.id = { [Op.ne]: excluirCitaId };

  return await Cita.findOne({ where });
}

exports.crear = catchAsync(async (req, res) => {
  const { cliente_id, profesional_id, servicio_id, fecha_hora, notas } = req.body;

  if (!cliente_id || !profesional_id || !servicio_id || !fecha_hora) {
    return res.status(400).json({ exito: false, mensaje: 'Cliente, profesional, servicio y fecha son requeridos' });
  }

  const servicio = await Servicio.findByPk(servicio_id);
  if (!servicio) {
    return res.status(404).json({ exito: false, mensaje: 'Servicio no encontrado' });
  }

  const duracion_min = servicio.duracion_min;

  const solapamiento = await verificarSolapamiento(profesional_id, fecha_hora, duracion_min);
  if (solapamiento) {
    return res.status(409).json({ exito: false, mensaje: 'El profesional ya tiene una cita en ese horario' });
  }

  const cita = await Cita.create({ cliente_id, profesional_id, servicio_id, fecha_hora, duracion_min, notas });

  const citaCompleta = await Cita.findByPk(cita.id, {
    include: [
      { model: Cliente, as: 'cliente', attributes: ['id', 'nombre', 'apellido'] },
      { model: Usuario, as: 'profesional', attributes: ['id', 'nombre'] },
      { model: Servicio, as: 'servicio', attributes: ['id', 'nombre', 'precio'] },
    ],
  });

  res.status(201).json({ exito: true, datos: citaCompleta, mensaje: 'Cita creada exitosamente' });
});

exports.actualizar = catchAsync(async (req, res) => {
  const cita = await Cita.findByPk(req.params.id);
  if (!cita) {
    return res.status(404).json({ exito: false, mensaje: 'Cita no encontrada' });
  }

  const { profesional_id, fecha_hora, servicio_id } = req.body;

  if (profesional_id || fecha_hora || servicio_id) {
    const prof = profesional_id || cita.profesional_id;
    const fecha = fecha_hora || cita.fecha_hora;
    let duracion = cita.duracion_min;

    if (servicio_id) {
      const servicio = await Servicio.findByPk(servicio_id);
      if (servicio) duracion = servicio.duracion_min;
    }

    const solapamiento = await verificarSolapamiento(prof, fecha, duracion, cita.id);
    if (solapamiento) {
      return res.status(409).json({ exito: false, mensaje: 'El profesional ya tiene una cita en ese horario' });
    }

    if (servicio_id) req.body.duracion_min = duracion;
  }

  await cita.update(req.body);
  const citaActualizada = await Cita.findByPk(cita.id, {
    include: [
      { model: Cliente, as: 'cliente', attributes: ['id', 'nombre', 'apellido'] },
      { model: Usuario, as: 'profesional', attributes: ['id', 'nombre'] },
      { model: Servicio, as: 'servicio', attributes: ['id', 'nombre', 'precio'] },
    ],
  });

  res.json({ exito: true, datos: citaActualizada, mensaje: 'Cita actualizada exitosamente' });
});

exports.cambiarEstado = catchAsync(async (req, res) => {
  const cita = await Cita.findByPk(req.params.id);
  if (!cita) {
    return res.status(404).json({ exito: false, mensaje: 'Cita no encontrada' });
  }

  const { estado } = req.body;
  const estadosValidos = ['programada', 'confirmada', 'en_curso', 'completada', 'cancelada', 'no_asistio'];

  if (!estadosValidos.includes(estado)) {
    return res.status(400).json({ exito: false, mensaje: 'Estado no válido' });
  }

  await cita.update({ estado });

  // Si se completa, crear registro en historial
  if (estado === 'completada') {
    await HistorialTratamiento.create({
      cliente_id: cita.cliente_id,
      cita_id: cita.id,
      profesional_id: cita.profesional_id,
      servicio_id: cita.servicio_id,
      fecha: new Date(),
      descripcion: `Cita completada - Servicio #${cita.servicio_id}`,
    });
  }

  res.json({ exito: true, datos: cita, mensaje: `Estado cambiado a '${estado}'` });
});
