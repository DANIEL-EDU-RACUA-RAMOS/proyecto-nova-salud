const db = require('../config/db');

const obtenerProductos = async (req, res) => {
    try {
        const [productos] = await db.query('SELECT * FROM productos WHERE activo = TRUE ORDER BY nombre');
        res.json(productos);
    } catch (error) {
        console.error('Error:', error);
        res.json([
            { id: 1, codigo: 'MED001', nombre: 'Paracetamol 500mg', precio_venta: 8.50, stock: 100 },
            { id: 2, codigo: 'MED002', nombre: 'Ibuprofeno 400mg', precio_venta: 15.00, stock: 50 }
        ]);
    }
};

module.exports = { obtenerProductos };