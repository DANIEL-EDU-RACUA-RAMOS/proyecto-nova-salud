const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// Registrar nuevo usuario (encripta contraseña)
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
        console.error('Error en registro:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

// Login (verifica con bcrypt)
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
        
        // VERIFICAR CONTRASEÑA ENCRIPTADA CON BCRYPT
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
        console.error('Error en login:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

module.exports = { login, registrarUsuario };