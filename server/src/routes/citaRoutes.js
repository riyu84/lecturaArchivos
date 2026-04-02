const router = require('express').Router();
const citaController = require('../controllers/citaController');
const autenticar = require('../middleware/autenticacion');
const autorizar = require('../middleware/autorizacion');

router.use(autenticar);

router.get('/', citaController.listar);
router.get('/:id', citaController.obtener);
router.post('/', autorizar('admin', 'recepcionista'), citaController.crear);
router.put('/:id', autorizar('admin', 'recepcionista'), citaController.actualizar);
router.patch('/:id/estado', citaController.cambiarEstado);

module.exports = router;
