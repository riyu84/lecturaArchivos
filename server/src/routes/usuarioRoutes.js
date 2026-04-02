const router = require('express').Router();
const usuarioController = require('../controllers/usuarioController');
const autenticar = require('../middleware/autenticacion');
const autorizar = require('../middleware/autorizacion');

router.use(autenticar, autorizar('admin'));

router.get('/', usuarioController.listar);
router.post('/', usuarioController.crear);
router.put('/:id', usuarioController.actualizar);
router.delete('/:id', usuarioController.eliminar);

module.exports = router;
