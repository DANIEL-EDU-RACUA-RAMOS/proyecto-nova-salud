const bcrypt = require('bcryptjs'); 
 
async function generateHashes() { 
    const usuarios = [ 
        { email: 'superadmin@novasalud.com', pass: 'Super123' }, 
        { email: 'admin@novasalud.com', pass: 'Admin123' }, 
        { email: 'cliente@test.com', pass: 'Cliente123' } 
    ]; 
 
    console.log('================================='); 
    console.log('HASHES REALES PARA TU BASE DE DATOS'); 
    console.log('=================================\n'); 
 
    for (const user of usuarios) { 
        const hash = await bcrypt.hash(user.pass, 10); 
        console.log(`-- ${user.email}  contrase¤a: ${user.pass}`); 
        console.log(`UPDATE usuarios SET password = '${hash}' WHERE email = '${user.email}';`); 
        console.log(''); 
    } 
 
    console.log('================================='); 
} 
 
generateHashes(); 
