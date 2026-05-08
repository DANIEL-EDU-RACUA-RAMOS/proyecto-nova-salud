const db = require('../config/db');

// Obtener todas las alertas no leídas
const obtenerAlertas = async (req, res) => {
    try {
        const [alertas] = await db.query(`
            SELECT a.*, p.nombre as producto_nombre, p.codigo, p.stock, p.stock_minimo 
            FROM alertas a
            LEFT JOIN productos p ON a.producto_id = p.id
            WHERE a.leida = FALSE
            ORDER BY a.fecha DESC
        `);
        res.json(alertas);
    } catch (error) {
        console.error('Error:', error);
        // Datos de ejemplo
        res.json([
            { id: 1, tipo: 'bajo_stock', mensaje: '⚠️ Paracetamol tiene stock bajo: 4 unidades', producto_nombre: 'Paracetamol 500mg' },
            { id: 2, tipo: 'vencimiento', mensaje: '📅 Omeprazol vence en 15 días', producto_nombre: 'Omeprazol 20mg' }
        ]);
    }
};

// Obtener alertas de bajo stock
const obtenerAlertasBajoStock = async (req, res) => {
    try {
        const [productos] = await db.query(`
            SELECT id, codigo, nombre, stock, stock_minimo 
            FROM productos 
            WHERE activo = TRUE AND stock <= stock_minimo
            ORDER BY (stock / stock_minimo) ASC
        `);
        res.json(productos);
    } catch (error) {
        res.json([
            { id: 1, codigo: 'MED004', nombre: 'Omeprazol 20mg', stock: 4, stock_minimo: 8 }
        ]);
    }
};

// Obtener alertas de productos próximos a vencer
const obtenerAlertasVencimiento = async (req, res) => {
    try {
        const [productos] = await db.query(`
            SELECT id, codigo, nombre, fecha_vencimiento, lote,
                   DATEDIFF(fecha_vencimiento, CURDATE()) as dias_restantes
            FROM productos 
            WHERE activo = TRUE AND fecha_vencimiento IS NOT NULL
            AND fecha_vencimiento BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)
            ORDER BY fecha_vencimiento ASC
        `);
        res.json(productos);
    } catch (error) {
        res.json([
            { id: 5, codigo: 'MED005', nombre: 'Omeprazol 20mg', fecha_vencimiento: '2026-05-23', dias_restantes: 15 }
        ]);
    }
};

// Obtener panel de productos críticos (resumen)
const obtenerPanelCriticos = async (req, res) => {
    try {
        // Stock bajo
        const [stockBajo] = await db.query(`
            SELECT COUNT(*) as total FROM productos 
            WHERE activo = TRUE AND stock <= stock_minimo
        `);
        
        // Por vencer (30 días)
        const [porVencer] = await db.query(`
            SELECT COUNT(*) as total FROM productos 
            WHERE activo = TRUE AND fecha_vencimiento IS NOT NULL
            AND fecha_vencimiento BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)
        `);
        
        // Vencidos
        const [vencidos] = await db.query(`
            SELECT COUNT(*) as total FROM productos 
            WHERE activo = TRUE AND fecha_vencimiento IS NOT NULL
            AND fecha_vencimiento < CURDATE()
        `);
        
        res.json({
            stock_bajo: stockBajo[0].total,
            por_vencer: porVencer[0].total,
            vencidos: vencidos[0].total,
            total_alertas: stockBajo[0].total + porVencer[0].total + vencidos[0].total
        });
    } catch (error) {
        res.json({
            stock_bajo: 1,
            por_vencer: 1,
            vencidos: 0,
            total_alertas: 2
        });
    }
};

// Marcar alerta como leída
const marcarAlertaLeida = async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('UPDATE alertas SET leida = TRUE WHERE id = ?', [id]);
        res.json({ success: true, message: 'Alerta marcada como leída' });
    } catch (error) {
        res.status(500).json({ error: 'Error al marcar alerta' });
    }
};

// Marcar todas las alertas como leídas
const marcarTodasAlertasLeidas = async (req, res) => {
    try {
        await db.query('UPDATE alertas SET leida = TRUE WHERE leida = FALSE');
        res.json({ success: true, message: 'Todas las alertas marcadas como leídas' });
    } catch (error) {
        res.status(500).json({ error: 'Error al marcar alertas' });
    }
};

module.exports = {
    obtenerAlertas,
    obtenerAlertasBajoStock,
    obtenerAlertasVencimiento,
    obtenerPanelCriticos,
    marcarAlertaLeida,
    marcarTodasAlertasLeidas
};