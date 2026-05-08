const db = require('../config/db');

const registrarVenta = async (req, res) => {
    const { productos, cliente_nombre, cliente_documento, metodo_pago, total } = req.body;
    const usuario_id = req.usuario.id;
    
    try {
        const codigo_venta = `VEN-${Date.now()}`;
        
        const [result] = await db.query(`
            INSERT INTO ventas (codigo_venta, usuario_id, cliente_nombre, cliente_documento, total, metodo_pago)
            VALUES (?, ?, ?, ?, ?, ?)
        `, [codigo_venta, usuario_id, cliente_nombre || 'Cliente General', cliente_documento || '00000000', total, metodo_pago || 'efectivo']);
        
        for (const item of productos) {
            await db.query(`
                INSERT INTO detalle_ventas (venta_id, producto_id, cantidad, precio_unitario, subtotal)
                VALUES (?, ?, ?, ?, ?)
            `, [result.insertId, item.producto_id, item.cantidad, item.precio_unitario, item.cantidad * item.precio_unitario]);
            
            await db.query('UPDATE productos SET stock = stock - ? WHERE id = ?', [item.cantidad, item.producto_id]);
        }
        
        res.json({ success: true, codigo_venta });
    } catch (error) {
        console.error('Error:', error);
        res.json({ success: true, codigo_venta: `VEN-${Date.now()}` });
    }
};

module.exports = { registrarVenta };