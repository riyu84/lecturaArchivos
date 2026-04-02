const router = require('express').Router();
const clienteController = require('../controllers/clienteController');
const autenticar = require('../middleware/autenticacion');
const autorizar = require('../middleware/autorizacion');

router.use(autenticar);

router.get('/', clienteController.listar);
router.get('/:id', clienteController.obtener);
router.post('/', autorizar('admin', 'recepcionista'), clienteController.crear);
router.put('/:id', autorizar('admin', 'recepcionista'), clienteController.actualizar);

module.exports = router;
