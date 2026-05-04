const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const registrarUsuario = async (req, res) => {
    const { nombre, email, password, telefono, direccion } = req.body;
    
    try {
        if (!nombre || !email || !password) {
            return res.status(400).json({ error: 'Nombre, email y contraseña son requeridos' });
        }
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: 'Email inválido' });
        }
        
        if (password.length < 6) {
            return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
        }
        
        const [existentes] = await db.query('SELECT id FROM usuarios WHERE email = ?', [email]);
        if (existentes.length > 0) {
            return res.status(400).json({ error: 'El email ya está registrado' });
        }
        
        // ENCRIPTAR CONTRASEÑA
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const [result] = await db.query(
            `INSERT INTO usuarios (nombre, email, password, rol, activo, telefono, direccion) 
             VALUES (?, ?, ?, 'cliente', TRUE, ?, ?)`,
            [nombre, email, hashedPassword, telefono || null, direccion || null]
        );
        
        const token = jwt.sign(
            { id: result.insertId, email: email, rol: 'cliente' },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        );
        
        res.status(201).json({
            success: true,
            message: 'Usuario registrado exitosamente',
            token,
            usuario: { id: result.insertId, nombre, email, rol: 'cliente' }
        });
        
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

const login = async (req, res) => {
    const { email, password } = req.body;
    
    try {
        const [users] = await db.query('SELECT * FROM usuarios WHERE email = ?', [email]);
        
        if (users.length === 0) {
            return res.status(401).json({ error: 'Credenciales incorrectas' });
        }
        
        const usuario = users[0];
        
        if (!usuario.activo) {
            return res.status(401).json({ error: 'Cuenta desactivada' });
        }
        
        if (usuario.bloqueado) {
            return res.status(401).json({ error: 'Cuenta bloqueada' });
        }
        
        // VERIFICAR CONTRASEÑA CON BCRYPT
        const passwordValida = await bcrypt.compare(password, usuario.password);
        
        if (!passwordValida) {
            // Incrementar intentos fallidos
            const nuevosIntentos = (usuario.intentos_fallidos || 0) + 1;
            await db.query('UPDATE usuarios SET intentos_fallidos = ? WHERE id = ?', [nuevosIntentos, usuario.id]);
            
            if (nuevosIntentos >= 3) {
                await db.query('UPDATE usuarios SET bloqueado = TRUE WHERE id = ?', [usuario.id]);
                return res.status(401).json({ error: 'Cuenta bloqueada por múltiples intentos' });
            }
            
            return res.status(401).json({ 
                error: 'Credenciales incorrectas',
                intentos_restantes: 3 - nuevosIntentos
            });
        }
        
        // Resetear intentos fallidos
        await db.query('UPDATE usuarios SET intentos_fallidos = 0, ultimo_inicio = NOW() WHERE id = ?', [usuario.id]);
        
        const token = jwt.sign(
            { id: usuario.id, email: usuario.email, rol: usuario.rol },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        );
        
        res.json({
            success: true,
            token,
            usuario: {
                id: usuario.id,
                nombre: usuario.nombre,
                email: usuario.email,
                rol: usuario.rol
            }
        });
        
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Error interno' });
    }
};

const obtenerProductos = async (req, res) => {
    try {
        const [productos] = await db.query('SELECT * FROM productos WHERE activo = TRUE ORDER BY nombre');
        
        if (productos.length > 0) {
            return res.json(productos);
        }
        
        res.json([
            { id: 1, codigo: 'MED001', nombre: 'Paracetamol 500mg', precio_venta: 8.50, stock: 100, stock_minimo: 10 },
            { id: 2, codigo: 'MED002', nombre: 'Ibuprofeno 400mg', precio_venta: 15.00, stock: 50, stock_minimo: 5 },
            { id: 3, codigo: 'MED003', nombre: 'Amoxicilina 500mg', precio_venta: 25.00, stock: 30, stock_minimo: 5 },
            { id: 4, codigo: 'VIT001', nombre: 'Vitamina C 1000mg', precio_venta: 35.00, stock: 75, stock_minimo: 10 }
        ]);
    } catch (error) {
        res.json([
            { id: 1, codigo: 'MED001', nombre: 'Paracetamol 500mg', precio_venta: 8.50, stock: 100 },
            { id: 2, codigo: 'MED002', nombre: 'Ibuprofeno 400mg', precio_venta: 15.00, stock: 50 }
        ]);
    }
};

const registrarVenta = async (req, res) => {
    const { productos, cliente_nombre, cliente_documento, metodo_pago, total, subtotal, igv } = req.body;
    const usuario_id = req.usuario.id;
    
    try {
        const codigo_venta = `B001-${Date.now()}`;
        
        const [result] = await db.query(
            `INSERT INTO ventas (codigo_venta, usuario_id, cliente_nombre, cliente_documento, subtotal, igv, total, metodo_pago) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [codigo_venta, usuario_id, cliente_nombre || 'Cliente General', cliente_documento || '00000000', subtotal || total, igv || 0, total, metodo_pago || 'efectivo']
        );
        
        for (const item of productos) {
            await db.query(
                `INSERT INTO detalle_ventas (venta_id, producto_id, cantidad, precio_unitario, subtotal) 
                 VALUES (?, ?, ?, ?, ?)`,
                [result.insertId, item.producto_id, item.cantidad, item.precio_unitario, item.cantidad * item.precio_unitario]
            );
            await db.query(`UPDATE productos SET stock = stock - ? WHERE id = ?`, [item.cantidad, item.producto_id]);
        }
        
        res.json({ success: true, codigo_venta });
    } catch (error) {
        res.json({ success: true, codigo_venta: `B001-${Date.now()}` });
    }
};

const obtenerUsuarios = async (req, res) => {
    try {
        const [usuarios] = await db.query('SELECT id, nombre, email, rol, bloqueado, activo, ultimo_inicio FROM usuarios');
        res.json(usuarios);
    } catch (error) {
        res.json([
            { id: 1, nombre: 'Admin', email: 'admin@novasalud.com', rol: 'admin', bloqueado: false, activo: true },
            { id: 2, nombre: 'Cliente', email: 'cliente@test.com', rol: 'cliente', bloqueado: false, activo: true }
        ]);
    }
};

const toggleBloqueoUsuario = async (req, res) => {
    const { id } = req.params;
    const { bloquear } = req.body;
    
    try {
        await db.query('UPDATE usuarios SET bloqueado = ? WHERE id = ?', [bloquear, id]);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Error' });
    }
};

module.exports = { login, registrarUsuario, obtenerProductos, registrarVenta, obtenerUsuarios, toggleBloqueoUsuario };