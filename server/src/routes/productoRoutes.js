const router = require('express').Router();
const productoController = require('../controllers/productoController');
const autenticar = require('../middleware/autenticacion');
const autorizar = require('../middleware/autorizacion');

router.use(autenticar);

router.get('/', productoController.listar);
router.get('/alertas', productoController.alertas);
router.post('/', autorizar('admin'), productoController.crear);
router.put('/:id', autorizar('admin'), productoController.actualizar);
router.post('/:id/movimiento', autorizar('admin'), productoController.registrarMovimiento);

module.exports = router;
