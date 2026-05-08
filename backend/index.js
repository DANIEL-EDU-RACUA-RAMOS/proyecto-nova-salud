const express = require('express');
const router = express.Router();

// Importar controladores
const authController = require('../controllers/authController');

// Middlewares
const { verificarToken } = require('../middlewares/auth');

// Rutas de autenticación (las que ya funcionan)
router.post('/auth/login', authController.login);
router.post('/auth/registro', authController.registrarUsuario);

// Ruta de prueba para verificar token
router.get('/verificar', verificarToken, (req, res) => {
    res.json({ success: true, usuario: req.usuario });
});

module.exports = router;