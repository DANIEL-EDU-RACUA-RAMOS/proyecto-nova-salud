const db = require('../config/db');

// Obtener todos los usuarios
const obtenerUsuarios = async (req, res) => {
    try {
        const [usuarios] = await db.query(`
            SELECT id, nombre, email, rol, telefono, direccion, intentos_fallidos, bloqueado, activo, ultimo_inicio, fecha_registro
            FROM usuarios
            ORDER BY id
        `);
        res.json(usuarios);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener usuarios' });
    }
};

// Obtener usuario por ID
const obtenerUsuarioPorId = async (req, res) => {
    const { id } = req.params;
    try {
        const [usuarios] = await db.query(`
            SELECT id, nombre, email, rol, telefono, direccion, activo, ultimo_inicio, fecha_registro
            FROM usuarios
            WHERE id = ?
        `, [id]);
        
        if (usuarios.length === 0) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }
        res.json(usuarios[0]);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener usuario' });
    }
};

// Cambiar rol de usuario
const cambiarRol = async (req, res) => {
    const { id } = req.params;
    const { rol } = req.body;
    
    if (!['super_admin', 'admin', 'cliente'].includes(rol)) {
        return res.status(400).json({ error: 'Rol inválido' });
    }
    
    try {
        const [usuario] = await db.query('SELECT rol, email, nombre FROM usuarios WHERE id = ?', [id]);
        if (usuario.length === 0) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }
        
        await db.query('UPDATE usuarios SET rol = ? WHERE id = ?', [rol, id]);
        
        // Crear notificación
        await crearNotificacion(1, 'cambio_rol', `${req.usuario.nombre} cambió el rol de ${usuario[0].nombre} a ${rol}`);
        
        res.json({ success: true, message: 'Rol actualizado' });
    } catch (error) {
        res.status(500).json({ error: 'Error al cambiar rol' });
    }
};

// Bloquear/Desbloquear usuario
const toggleBloqueoUsuario = async (req, res) => {
    const { id } = req.params;
    const { bloquear } = req.body;
    
    try {
        const [usuario] = await db.query('SELECT email, nombre FROM usuarios WHERE id = ?', [id]);
        if (usuario.length === 0) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }
        
        await db.query('UPDATE usuarios SET bloqueado = ?, intentos_fallidos = 0 WHERE id = ?', [bloquear, id]);
        
        // Crear notificación
        await crearNotificacion(1, bloquear ? 'usuario_bloqueado' : 'usuario_desbloqueado', 
            `${req.usuario.nombre} ${bloquear ? 'bloqueó' : 'desbloqueó'} a ${usuario[0].nombre}`);
        
        res.json({ success: true, message: `Usuario ${bloquear ? 'bloqueado' : 'desbloqueado'}` });
    } catch (error) {
        res.status(500).json({ error: 'Error al modificar usuario' });
    }
};

// Editar usuario
const editarUsuario = async (req, res) => {
    const { id } = req.params;
    const { nombre, telefono, direccion } = req.body;
    
    try {
        await db.query(`
            UPDATE usuarios 
            SET nombre = ?, telefono = ?, direccion = ?
            WHERE id = ?
        `, [nombre, telefono || null, direccion || null, id]);
        
        res.json({ success: true, message: 'Usuario actualizado correctamente' });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Error al actualizar usuario' });
    }
};

// Resetear intentos fallidos
const resetearIntentos = async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('UPDATE usuarios SET intentos_fallidos = 0 WHERE id = ?', [id]);
        res.json({ success: true, message: 'Intentos reseteados' });
    } catch (error) {
        res.status(500).json({ error: 'Error al resetear intentos' });
    }
};

// Obtener logs de acceso
const obtenerLogs = async (req, res) => {
    try {
        const [logs] = await db.query(`
            SELECT l.*, u.nombre as usuario_nombre
            FROM logs_acceso l
            LEFT JOIN usuarios u ON l.usuario_id = u.id
            ORDER BY l.fecha DESC
            LIMIT 200
        `);
        res.json(logs);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener logs' });
    }
};

// =============================================
// NOTIFICACIONES
// =============================================

// Crear notificación
const crearNotificacion = async (usuario_id, tipo, mensaje) => {
    try {
        await db.query(`
            INSERT INTO notificaciones (usuario_id, tipo, mensaje, leida)
            VALUES (?, ?, ?, FALSE)
        `, [usuario_id, tipo, mensaje]);
    } catch (error) {
        console.error('Error al crear notificación:', error);
    }
};

// Obtener notificaciones del usuario
const obtenerNotificaciones = async (req, res) => {
    try {
        const [notificaciones] = await db.query(`
            SELECT * FROM notificaciones 
            WHERE usuario_id = ? 
            ORDER BY fecha DESC 
            LIMIT 50
        `, [req.usuario.id]);
        res.json(notificaciones);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener notificaciones' });
    }
};

// Obtener notificaciones no leídas
const obtenerNotificacionesNoLeidas = async (req, res) => {
    try {
        const [notificaciones] = await db.query(`
            SELECT * FROM notificaciones 
            WHERE usuario_id = ? AND leida = FALSE 
            ORDER BY fecha DESC
        `, [req.usuario.id]);
        res.json(notificaciones);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener notificaciones' });
    }
};

// Marcar notificación como leída
const marcarNotificacionLeida = async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('UPDATE notificaciones SET leida = TRUE WHERE id = ? AND usuario_id = ?', [id, req.usuario.id]);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Error al marcar notificación' });
    }
};

// Marcar todas como leídas
const marcarTodasNotificacionesLeidas = async (req, res) => {
    try {
        await db.query('UPDATE notificaciones SET leida = TRUE WHERE usuario_id = ?', [req.usuario.id]);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Error al marcar notificaciones' });
    }
};

// Enviar notificación desde admin
const enviarNotificacionAdmin = async (req, res) => {
    const { usuario_id, tipo, mensaje } = req.body;
    
    if (req.usuario.rol !== 'admin' && req.usuario.rol !== 'super_admin') {
        return res.status(403).json({ error: 'No autorizado' });
    }
    
    try {
        await crearNotificacion(usuario_id, tipo, mensaje);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Error al enviar notificación' });
    }
};

module.exports = {
    obtenerUsuarios,
    obtenerUsuarioPorId,
    cambiarRol,
    toggleBloqueoUsuario,
    editarUsuario,
    resetearIntentos,
    obtenerLogs,
    obtenerNotificaciones,
    obtenerNotificacionesNoLeidas,
    marcarNotificacionLeida,
    marcarTodasNotificacionesLeidas,
    enviarNotificacionAdmin,
    crearNotificacion
};