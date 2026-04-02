const router = require('express').Router();
const reporteController = require('../controllers/reporteController');
const autenticar = require('../middleware/autenticacion');
const autorizar = require('../middleware/autorizacion');

router.use(autenticar, autorizar('admin'));

router.get('/ingresos', reporteController.ingresos);
router.get('/servicios-populares', reporteController.serviciosPopulares);
router.get('/profesionales', reporteController.profesionales);

module.exports = router;
