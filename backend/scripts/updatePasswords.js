const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

async function updatePasswords() {
    const connection = await mysql.createConnection({
        host: 'sql.freedb.tech',
        user: 'u_eOwwq2',
        password: 'X2j30Rc8ll3R',
        database: 'freedb_Nc7fz8UV'
    });

    console.log('✅ Conectado a la base de datos');

    // Obtener todos los usuarios
    const [usuarios] = await connection.execute('SELECT id, email, password FROM usuarios');
    
    for (const user of usuarios) {
        // Si la contraseña NO empieza con $2a$ o $2b$ (no está encriptada)
        if (!user.password.startsWith('$2a$') && !user.password.startsWith('$2b$')) {
            const hash = await bcrypt.hash(user.password, 10);
            await connection.execute('UPDATE usuarios SET password = ? WHERE id = ?', [hash, user.id]);
            console.log(`✅ Actualizada contraseña para ${user.email} -> ${hash.substring(0, 20)}...`);
        } else {
            console.log(`⏭️ ${user.email} ya tiene contraseña encriptada: ${user.password.substring(0, 20)}...`);
        }
    }
    
    console.log('✅ Proceso completado');
    await connection.end();
}

updatePasswords().catch(console.error);