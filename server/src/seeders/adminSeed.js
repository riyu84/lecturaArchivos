require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const bcrypt = require('bcryptjs');
const { sequelize, Usuario, Servicio } = require('../models');

async function seed() {
  try {
    await sequelize.sync();
    console.log('Base de datos sincronizada');

    // Crear admin
    const adminExiste = await Usuario.scope('conPassword').findOne({ where: { rol: 'admin' } });
    if (!adminExiste) {
      const password_hash = await bcrypt.hash('admin123', 10);
      await Usuario.create({
        nombre: 'Administrador',
        email: 'admin@centro.com',
        password_hash,
        rol: 'admin',
        telefono: '0000000000',
      });
      console.log('Usuario admin creado: admin@centro.com / admin123');
    } else {
      console.log('Usuario admin ya existe');
    }

    // Crear profesional de ejemplo
    const profExiste = await Usuario.scope('conPassword').findOne({ where: { email: 'maria@centro.com' } });
    if (!profExiste) {
      const password_hash = await bcrypt.hash('prof123', 10);
      await Usuario.create({
        nombre: 'María García',
        email: 'maria@centro.com',
        password_hash,
        rol: 'profesional',
        telefono: '1111111111',
      });
      console.log('Profesional creada: maria@centro.com / prof123');
    }

    // Crear recepcionista de ejemplo
    const recepExiste = await Usuario.scope('conPassword').findOne({ where: { email: 'recepcion@centro.com' } });
    if (!recepExiste) {
      const password_hash = await bcrypt.hash('recep123', 10);
      await Usuario.create({
        nombre: 'Laura Rodríguez',
        email: 'recepcion@centro.com',
        password_hash,
        rol: 'recepcionista',
        telefono: '2222222222',
      });
      console.log('Recepcionista creada: recepcion@centro.com / recep123');
    }

    // Crear servicios de ejemplo
    const serviciosExisten = await Servicio.count();
    if (serviciosExisten === 0) {
      await Servicio.bulkCreate([
        { nombre: 'Limpieza Facial', descripcion: 'Limpieza profunda del rostro', duracion_min: 60, precio: 450.00 },
        { nombre: 'Masaje Relajante', descripcion: 'Masaje corporal de relajación', duracion_min: 90, precio: 600.00 },
        { nombre: 'Manicure', descripcion: 'Cuidado y embellecimiento de uñas', duracion_min: 45, precio: 250.00 },
        { nombre: 'Pedicure', descripcion: 'Cuidado completo de pies', duracion_min: 60, precio: 300.00 },
        { nombre: 'Tratamiento Capilar', descripcion: 'Tratamiento nutritivo para el cabello', duracion_min: 120, precio: 800.00 },
        { nombre: 'Depilación Láser', descripcion: 'Depilación con tecnología láser', duracion_min: 30, precio: 500.00 },
      ]);
      console.log('Servicios de ejemplo creados');
    }

    console.log('Seed completado exitosamente');
    process.exit(0);
  } catch (error) {
    console.error('Error en seed:', error);
    process.exit(1);
  }
}

seed();
