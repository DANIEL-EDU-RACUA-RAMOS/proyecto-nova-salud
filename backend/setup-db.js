const mysql = require('mysql2/promise');

async function setupDatabase() {
    const connection = await mysql.createConnection({
        host: 'sql.freedb.tech',
        user: 'u_nnUIR6',
        password: 'M50gF1s7o5Ya',
        database: 'freedb_6z5SHWxH'
    });

    console.log('✅ Conectado a la base de datos');

    // Crear tabla usuarios
    await connection.execute(`
        CREATE TABLE IF NOT EXISTS usuarios (
            id INT PRIMARY KEY AUTO_INCREMENT,
            nombre VARCHAR(100) NOT NULL,
            email VARCHAR(100) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            rol ENUM('super_admin', 'admin', 'cliente') DEFAULT 'cliente',
            telefono VARCHAR(20) NULL,
            direccion TEXT NULL,
            intentos_fallidos INT DEFAULT 0,
            bloqueado BOOLEAN DEFAULT FALSE,
            activo BOOLEAN DEFAULT TRUE,
            ultimo_inicio DATETIME NULL,
            fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `);
    console.log('✅ Tabla usuarios creada');

    // Crear tabla categorias
    await connection.execute(`
        CREATE TABLE IF NOT EXISTS categorias (
            id INT PRIMARY KEY AUTO_INCREMENT,
            nombre VARCHAR(100) UNIQUE NOT NULL,
            descripcion TEXT,
            activo BOOLEAN DEFAULT TRUE
        )
    `);
    console.log('✅ Tabla categorias creada');

    // Crear tabla productos
    await connection.execute(`
        CREATE TABLE IF NOT EXISTS productos (
            id INT PRIMARY KEY AUTO_INCREMENT,
            codigo VARCHAR(50) UNIQUE NOT NULL,
            nombre VARCHAR(200) NOT NULL,
            descripcion TEXT,
            categoria_id INT,
            precio_compra DECIMAL(10,2) DEFAULT 0,
            precio_venta DECIMAL(10,2) DEFAULT 0,
            stock INT DEFAULT 0,
            stock_minimo INT DEFAULT 5,
            unidad_medida VARCHAR(20) DEFAULT 'unidad',
            fecha_vencimiento DATE,
            lote VARCHAR(50),
            ubicacion VARCHAR(100),
            proveedor VARCHAR(200),
            activo BOOLEAN DEFAULT TRUE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE SET NULL
        )
    `);
    console.log('✅ Tabla productos creada');

    // Crear tabla ventas
    await connection.execute(`
        CREATE TABLE IF NOT EXISTS ventas (
            id INT PRIMARY KEY AUTO_INCREMENT,
            codigo_venta VARCHAR(50) UNIQUE NOT NULL,
            usuario_id INT NOT NULL,
            cliente_nombre VARCHAR(200) DEFAULT 'Cliente General',
            cliente_documento VARCHAR(50),
            subtotal DECIMAL(10,2) DEFAULT 0,
            igv DECIMAL(10,2) DEFAULT 0,
            total DECIMAL(10,2) DEFAULT 0,
            metodo_pago ENUM('efectivo', 'tarjeta', 'yape', 'plin') DEFAULT 'efectivo',
            estado ENUM('completada', 'anulada') DEFAULT 'completada',
            fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
        )
    `);
    console.log('✅ Tabla ventas creada');

    // Crear tabla detalle_ventas
    await connection.execute(`
        CREATE TABLE IF NOT EXISTS detalle_ventas (
            id INT PRIMARY KEY AUTO_INCREMENT,
            venta_id INT NOT NULL,
            producto_id INT NOT NULL,
            cantidad INT NOT NULL,
            precio_unitario DECIMAL(10,2) NOT NULL,
            subtotal DECIMAL(10,2) NOT NULL,
            FOREIGN KEY (venta_id) REFERENCES ventas(id) ON DELETE CASCADE,
            FOREIGN KEY (producto_id) REFERENCES productos(id)
        )
    `);
    console.log('✅ Tabla detalle_ventas creada');

    // Crear tabla alertas
    await connection.execute(`
        CREATE TABLE IF NOT EXISTS alertas (
            id INT PRIMARY KEY AUTO_INCREMENT,
            producto_id INT,
            tipo VARCHAR(50),
            mensaje VARCHAR(255),
            leida BOOLEAN DEFAULT FALSE,
            fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE
        )
    `);
    console.log('✅ Tabla alertas creada');

    // Crear tabla logs_acceso
    await connection.execute(`
        CREATE TABLE IF NOT EXISTS logs_acceso (
            id INT PRIMARY KEY AUTO_INCREMENT,
            usuario_id INT NULL,
            email VARCHAR(100),
            accion VARCHAR(50),
            ip_address VARCHAR(45),
            fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
        )
    `);
    console.log('✅ Tabla logs_acceso creada');

    // Insertar categorías
    await connection.execute(`
        INSERT IGNORE INTO categorias (nombre, descripcion) VALUES
        ('Medicamentos', 'Medicamentos en general'),
        ('Vitaminas', 'Suplementos vitamínicos'),
        ('Cuidado Personal', 'Productos de higiene personal')
    `);
    console.log('✅ Categorías insertadas');

    // Insertar usuarios de prueba
    await connection.execute(`
        INSERT IGNORE INTO usuarios (nombre, email, password, rol) VALUES
        ('Super Administrador', 'superadmin@novasalud.com', 'Super123', 'super_admin'),
        ('Administrador', 'admin@novasalud.com', 'Admin123', 'admin'),
        ('Cliente Demo', 'cliente@test.com', 'Cliente123', 'cliente')
    `);
    console.log('✅ Usuarios insertados');

    // Insertar productos de prueba
    await connection.execute(`
        INSERT IGNORE INTO productos (codigo, nombre, categoria_id, precio_venta, stock, stock_minimo) VALUES
        ('MED001', 'Paracetamol 500mg', 1, 8.50, 100, 10),
        ('MED002', 'Ibuprofeno 400mg', 1, 15.00, 50, 5),
        ('MED003', 'Amoxicilina 500mg', 1, 25.00, 30, 5),
        ('VIT001', 'Vitamina C 1000mg', 2, 35.00, 75, 10),
        ('MED004', 'Omeprazol 20mg', 1, 22.00, 4, 8)
    `);
    console.log('✅ Productos insertados');

    console.log('\n🎉 BASE DE DATOS CONFIGURADA CORRECTAMENTE');
    console.log('🔑 Credenciales:');
    console.log('   admin@novasalud.com / Admin123');
    console.log('   cliente@test.com / Cliente123');

    await connection.end();
}

setupDatabase().catch(console.error);