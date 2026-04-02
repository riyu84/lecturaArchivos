const { Producto, MovimientoInventario, sequelize } = require('../models');
const { Op } = require('sequelize');
const catchAsync = require('../utils/catchAsync');

exports.listar = catchAsync(async (req, res) => {
  const { buscar, pagina = 1, limite = 20 } = req.query;
  const where = { activo: true };

  if (buscar) {
    where[Op.or] = [
      { nombre: { [Op.like]: `%${buscar}%` } },
      { marca: { [Op.like]: `%${buscar}%` } },
    ];
  }

  const offset = (pagina - 1) * limite;
  const { count, rows } = await Producto.findAndCountAll({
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

exports.alertas = catchAsync(async (req, res) => {
  const productos = await Producto.findAll({
    where: {
      activo: true,
      [Op.and]: sequelize.literal('stock_actual <= stock_minimo'),
    },
    order: [['stock_actual', 'ASC']],
  });

  res.json({ exito: true, datos: productos });
});

exports.crear = catchAsync(async (req, res) => {
  const { nombre, descripcion, marca, precio_compra, precio_venta, stock_actual, stock_minimo } = req.body;

  if (!nombre) {
    return res.status(400).json({ exito: false, mensaje: 'El nombre es requerido' });
  }

  const producto = await Producto.create({
    nombre, descripcion, marca, precio_compra, precio_venta,
    stock_actual: stock_actual || 0,
    stock_minimo: stock_minimo || 5,
  });

  res.status(201).json({ exito: true, datos: producto, mensaje: 'Producto creado exitosamente' });
});

exports.actualizar = catchAsync(async (req, res) => {
  const producto = await Producto.findByPk(req.params.id);
  if (!producto) {
    return res.status(404).json({ exito: false, mensaje: 'Producto no encontrado' });
  }

  await producto.update(req.body);
  res.json({ exito: true, datos: producto, mensaje: 'Producto actualizado exitosamente' });
});

exports.registrarMovimiento = catchAsync(async (req, res) => {
  const { tipo, cantidad, motivo } = req.body;
  const producto_id = req.params.id;

  if (!tipo || !cantidad) {
    return res.status(400).json({ exito: false, mensaje: 'Tipo y cantidad son requeridos' });
  }

  const producto = await Producto.findByPk(producto_id);
  if (!producto) {
    return res.status(404).json({ exito: false, mensaje: 'Producto no encontrado' });
  }

  const t = await sequelize.transaction();
  try {
    await MovimientoInventario.create({
      producto_id, tipo, cantidad, motivo,
      usuario_id: req.usuario.id,
    }, { transaction: t });

    let nuevoStock = producto.stock_actual;
    if (tipo === 'entrada') nuevoStock += cantidad;
    else if (tipo === 'salida') nuevoStock -= cantidad;
    else if (tipo === 'ajuste') nuevoStock = cantidad;

    if (nuevoStock < 0) {
      await t.rollback();
      return res.status(400).json({ exito: false, mensaje: 'Stock insuficiente' });
    }

    await producto.update({ stock_actual: nuevoStock }, { transaction: t });
    await t.commit();

    res.json({ exito: true, datos: producto, mensaje: `Movimiento registrado. Stock actual: ${nuevoStock}` });
  } catch (error) {
    await t.rollback();
    throw error;
  }
});
