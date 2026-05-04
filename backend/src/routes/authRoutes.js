const express = require('express');
const router = express.Router();
const { 
    login, 
    registrarUsuario, 
    obtenerProductos, 
    registrarVenta,
    obtenerUsuarios,
    toggleBloqueoUsuario
} = require('../controllers/authController');
const { verificarToken, verificarRol } = require('../middlewares/auth');

router.post('/login', login);
router.post('/registro', registrarUsuario);
router.get('/productos', verificarToken, obtenerProductos);
router.post('/ventas', verificarToken, registrarVenta);
router.get('/usuarios', verificarToken, verificarRol(['admin', 'super_admin']), obtenerUsuarios);
router.put('/usuarios/:id/bloquear', verificarToken, verificarRol(['admin', 'super_admin']), toggleBloqueoUsuario);

module.exports = router;