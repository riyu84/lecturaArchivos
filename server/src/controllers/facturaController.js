const { Factura, DetalleFactura, Cliente, Cita, Servicio, Producto, sequelize } = require('../models');
const catchAsync = require('../utils/catchAsync');

exports.listar = catchAsync(async (req, res) => {
  const { estado, pagina = 1, limite = 20 } = req.query;
  const where = {};
  if (estado) where.estado = estado;

  const offset = (pagina - 1) * limite;
  const { count, rows } = await Factura.findAndCountAll({
    where,
    include: [{ model: Cliente, as: 'cliente', attributes: ['id', 'nombre', 'apellido'] }],
    order: [['fecha', 'DESC']],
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
  const factura = await Factura.findByPk(req.params.id, {
    include: [
      { model: Cliente, as: 'cliente' },
      { model: Cita, as: 'cita' },
      {
        model: DetalleFactura, as: 'detalles',
        include: [
          { model: Servicio, as: 'servicio', attributes: ['id', 'nombre'] },
          { model: Producto, as: 'producto', attributes: ['id', 'nombre'] },
        ],
      },
    ],
  });

  if (!factura) {
    return res.status(404).json({ exito: false, mensaje: 'Factura no encontrada' });
  }

  res.json({ exito: true, datos: factura });
});

exports.crear = catchAsync(async (req, res) => {
  const { cliente_id, cita_id, detalles, metodo_pago, notas } = req.body;

  if (!cliente_id || !detalles || detalles.length === 0) {
    return res.status(400).json({ exito: false, mensaje: 'Cliente y al menos un detalle son requeridos' });
  }

  const t = await sequelize.transaction();
  try {
    let subtotal = 0;
    const detallesProcesados = [];

    for (const detalle of detalles) {
      const lineaSubtotal = detalle.cantidad * detalle.precio_unitario;
      subtotal += lineaSubtotal;
      detallesProcesados.push({
        ...detalle,
        subtotal: lineaSubtotal,
      });
    }

    const impuesto = subtotal * 0.16; // 16% IVA
    const total = subtotal + impuesto;

    const factura = await Factura.create({
      cliente_id, cita_id, fecha: new Date(),
      subtotal, impuesto, total,
      estado: metodo_pago ? 'pagada' : 'pendiente',
      metodo_pago, notas,
    }, { transaction: t });

    for (const detalle of detallesProcesados) {
      await DetalleFactura.create({
        factura_id: factura.id,
        ...detalle,
      }, { transaction: t });
    }

    await t.commit();

    const facturaCompleta = await Factura.findByPk(factura.id, {
      include: [
        { model: Cliente, as: 'cliente', attributes: ['id', 'nombre', 'apellido'] },
        { model: DetalleFactura, as: 'detalles' },
      ],
    });

    res.status(201).json({ exito: true, datos: facturaCompleta, mensaje: 'Factura creada exitosamente' });
  } catch (error) {
    await t.rollback();
    throw error;
  }
});

exports.cambiarEstado = catchAsync(async (req, res) => {
  const factura = await Factura.findByPk(req.params.id);
  if (!factura) {
    return res.status(404).json({ exito: false, mensaje: 'Factura no encontrada' });
  }

  const { estado, metodo_pago } = req.body;
  const cambios = { estado };
  if (metodo_pago) cambios.metodo_pago = metodo_pago;

  await factura.update(cambios);
  res.json({ exito: true, datos: factura, mensaje: `Estado de factura cambiado a '${estado}'` });
});
