require('dotenv').config();
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);

app.get('/', (req, res) => {
    res.json({ message: 'API Nova Salud funcionando correctamente' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(` Servidor corriendo en http://localhost:${PORT}`);
    console.log(`   POST /api/auth/login`);
    console.log(`   POST /api/auth/registro`);
    console.log(`   GET  /api/auth/productos`);
    console.log(`   POST /api/auth/ventas`);
    console.log(`   GET  /api/auth/usuarios`);
    console.log(`   PUT  /api/auth/usuarios/:id/bloquear`);
});