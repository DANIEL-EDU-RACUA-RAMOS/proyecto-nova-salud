const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const seguridadController = require('../controllers/seguridadController');
const { verificarToken, verificarRol } = require('../middlewares/auth');

// =============================================
// RUTAS DE AUTENTICACIÓN
// =============================================
router.post('/auth/login', authController.login);
router.post('/auth/registro', authController.registrarUsuario);

// =============================================
// RUTAS DE PRODUCTOS
// =============================================
router.get('/auth/productos', verificarToken, (req, res) => {
    const productos = [
        { id: 1, codigo: 'MED001', nombre: 'Paracetamol 500mg', precio_venta: 8.50, stock: 100, stock_minimo: 10, fecha_vencimiento: '2026-06-15' },
        { id: 2, codigo: 'MED002', nombre: 'Ibuprofeno 400mg', precio_venta: 15.00, stock: 50, stock_minimo: 5, fecha_vencimiento: '2026-05-20' },
        { id: 3, codigo: 'MED003', nombre: 'Amoxicilina 500mg', precio_venta: 25.00, stock: 30, stock_minimo: 5, fecha_vencimiento: '2026-04-30' },
        { id: 4, codigo: 'VIT001', nombre: 'Vitamina C 1000mg', precio_venta: 35.00, stock: 75, stock_minimo: 10, fecha_vencimiento: '2026-07-01' },
        { id: 5, codigo: 'MED004', nombre: 'Omeprazol 20mg', precio_venta: 22.00, stock: 4, stock_minimo: 8, fecha_vencimiento: '2026-04-01' }
    ];
    res.json(productos);
});

router.put('/auth/productos/:id/stock', verificarToken, verificarRol(['admin', 'super_admin']), (req, res) => {
    res.json({ success: true, message: 'Stock actualizado' });
});

// =============================================
// RUTAS DE VENTAS
// =============================================
router.post('/auth/ventas', verificarToken, (req, res) => {
    res.json({ success: true, codigo_venta: `VEN-${Date.now()}` });
});

// =============================================
// RUTAS DE FACTURAS
// =============================================
router.get('/auth/mis-facturas', verificarToken, (req, res) => {
    const facturas = [
        { id: 1, codigo: 'B001-2026-001', fecha: '2026-05-08', total: 17.00, estado: 'pagado', tipo: 'boleta' },
        { id: 2, codigo: 'B001-2026-002', fecha: '2026-05-07', total: 25.00, estado: 'pagado', tipo: 'boleta' }
    ];
    res.json(facturas);
});

router.get('/auth/mis-facturas/:id', verificarToken, (req, res) => {
    res.json({
        id: req.params.id,
        codigo: 'B001-2026-001',
        fecha: '2026-05-08',
        subtotal: 14.41,
        igv: 2.59,
        total: 17.00,
        productos: [{ nombre: 'Paracetamol 500mg', cantidad: 2, precio: 8.50, subtotal: 17.00 }],
        cliente: { nombre: req.usuario.nombre, documento: '12345678' }
    });
});

// =============================================
// RUTAS DE VENCIMIENTO
// =============================================
router.get('/auth/productos/por-vencer', verificarToken, (req, res) => {
    res.json([
        { id: 2, nombre: 'Ibuprofeno 400mg', fecha_vencimiento: '2026-05-20', dias_restantes: 12, stock: 50 },
        { id: 3, nombre: 'Amoxicilina 500mg', fecha_vencimiento: '2026-04-30', dias_restantes: 5, stock: 30 }
    ]);
});

router.get('/auth/productos/vencidos', verificarToken, (req, res) => {
    res.json([{ id: 5, nombre: 'Omeprazol 20mg', fecha_vencimiento: '2026-04-01', stock: 4 }]);
});

// =============================================
// RUTAS DE SEGURIDAD
// =============================================
router.get('/auth/usuarios', verificarToken, verificarRol(['admin', 'super_admin']), seguridadController.obtenerUsuarios);
router.put('/auth/usuarios/:id/bloquear', verificarToken, verificarRol(['admin', 'super_admin']), seguridadController.toggleBloqueoUsuario);
router.put('/auth/usuarios/:id/editar', verificarToken, seguridadController.editarUsuario);
router.put('/auth/usuarios/:id/rol', verificarToken, verificarRol(['super_admin']), seguridadController.cambiarRol);

// =============================================
// RUTAS DE NOTIFICACIONES
// =============================================
router.get('/auth/notificaciones', verificarToken, seguridadController.obtenerNotificaciones);
router.get('/auth/notificaciones/no-leidas', verificarToken, seguridadController.obtenerNotificacionesNoLeidas);
router.put('/auth/notificaciones/:id/leer', verificarToken, seguridadController.marcarNotificacionLeida);
router.put('/auth/notificaciones/leer/todas', verificarToken, seguridadController.marcarTodasNotificacionesLeidas);
router.post('/auth/notificaciones/enviar', verificarToken, seguridadController.enviarNotificacionAdmin);

module.exports = router;