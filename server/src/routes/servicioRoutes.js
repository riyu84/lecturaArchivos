const router = require('express').Router();
const servicioController = require('../controllers/servicioController');
const autenticar = require('../middleware/autenticacion');
const autorizar = require('../middleware/autorizacion');

router.use(autenticar);

router.get('/', servicioController.listar);
router.post('/', autorizar('admin'), servicioController.crear);
router.put('/:id', autorizar('admin'), servicioController.actualizar);

module.exports = router;
