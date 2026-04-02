const router = require('express').Router();
const facturaController = require('../controllers/facturaController');
const autenticar = require('../middleware/autenticacion');
const autorizar = require('../middleware/autorizacion');

router.use(autenticar);

router.get('/', facturaController.listar);
router.get('/:id', facturaController.obtener);
router.post('/', autorizar('admin', 'recepcionista'), facturaController.crear);
router.patch('/:id/estado', autorizar('admin', 'recepcionista'), facturaController.cambiarEstado);

module.exports = router;
