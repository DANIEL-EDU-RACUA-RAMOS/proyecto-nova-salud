import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Registro from './pages/Registro';
import Ventas from './pages/Ventas';
import AdminPanel from './pages/AdminPanel';
import MisFacturas from './pages/MisFacturas';
import MiPerfil from './pages/MiPerfil';

function App() {
    const [usuario, setUsuario] = useState(() => {
        const saved = localStorage.getItem('usuario');
        return saved ? JSON.parse(saved) : null;
    });

    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<Login setUsuario={setUsuario} />} />
                <Route path="/registro" element={<Registro setUsuario={setUsuario} />} />
                <Route path="/ventas" element={usuario ? <Ventas /> : <Navigate to="/login" />} />
                <Route path="/admin" element={usuario && (usuario.rol === 'admin' || usuario.rol === 'super_admin') ? <AdminPanel /> : <Navigate to="/login" />} />
                <Route path="/mis-facturas" element={usuario ? <MisFacturas /> : <Navigate to="/login" />} />
                <Route path="/mi-perfil" element={usuario ? <MiPerfil /> : <Navigate to="/login" />} />
                <Route path="/" element={<Navigate to="/login" />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;