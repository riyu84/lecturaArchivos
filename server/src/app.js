require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const manejoErrores = require('./middleware/manejoErrores');
const { sequelize } = require('./models');

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Rutas
app.use('/api/v1/auth', require('./routes/authRoutes'));
app.use('/api/v1/usuarios', require('./routes/usuarioRoutes'));
app.use('/api/v1/clientes', require('./routes/clienteRoutes'));
app.use('/api/v1/servicios', require('./routes/servicioRoutes'));
app.use('/api/v1/citas', require('./routes/citaRoutes'));
app.use('/api/v1/productos', require('./routes/productoRoutes'));
app.use('/api/v1/facturas', require('./routes/facturaRoutes'));
app.use('/api/v1/reportes', require('./routes/reporteRoutes'));

// Ruta de salud
app.get('/api/v1/salud', (req, res) => {
  res.json({ exito: true, mensaje: 'API Centro de Estética funcionando correctamente' });
});

// Manejo de errores
app.use(manejoErrores);

// Iniciar servidor
const PORT = process.env.PORT || 5000;

sequelize.sync({ alter: process.env.NODE_ENV === 'development' }).then(() => {
  console.log('Base de datos sincronizada');
  app.listen(PORT, () => {
    console.log(`Servidor corriendo en puerto ${PORT}`);
  });
}).catch((err) => {
  console.error('Error al conectar con la base de datos:', err);
});

module.exports = app;
