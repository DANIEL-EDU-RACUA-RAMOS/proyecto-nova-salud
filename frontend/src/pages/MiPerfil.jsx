import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const MiPerfil = () => {
    const navigate = useNavigate();
    const [usuario, setUsuario] = useState(null);
    const [formData, setFormData] = useState({ nombre: '', telefono: '', direccion: '' });
    const [mensaje, setMensaje] = useState(null);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        const usuarioGuardado = localStorage.getItem('usuario');
        if (!usuarioGuardado) {
            navigate('/login');
            return;
        }
        const user = JSON.parse(usuarioGuardado);
        setUsuario(user);
        setFormData({
            nombre: user.nombre || '',
            telefono: user.telefono || '',
            direccion: user.direccion || ''
        });
        setCargando(false);
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/auth/usuarios/${usuario?.id}/editar`, formData);
            const usuarioActualizado = { ...usuario, ...formData };
            localStorage.setItem('usuario', JSON.stringify(usuarioActualizado));
            setUsuario(usuarioActualizado);
            setMensaje({ texto: '✅ Perfil actualizado correctamente', tipo: 'exito' });
            setTimeout(() => setMensaje(null), 3000);
        } catch (error) {
            setMensaje({ texto: 'Error al actualizar perfil', tipo: 'error' });
            setTimeout(() => setMensaje(null), 3000);
        }
    };

    const cerrarSesion = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        navigate('/login');
    };

    if (cargando) return <div style={styles.cargando}>Cargando...</div>;

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <div style={styles.logo}>🏥 Nova Salud - Mi Perfil</div>
                <div style={styles.headerInfo}>
                    <span>👤 {usuario?.nombre}</span>
                    <span style={styles.rol}>{usuario?.rol}</span>
                    <button onClick={() => navigate('/ventas')} style={styles.botonVolver}>🛒 Volver a Ventas</button>
                    <button onClick={cerrarSesion} style={styles.botonCerrar}>🚪 Cerrar Sesión</button>
                </div>
            </div>

            <div style={styles.main}>
                <div style={styles.card}>
                    <h2>👤 Mi Perfil</h2>
                    <p style={styles.subtitulo}>Actualiza tus datos personales</p>

                    {mensaje && (
                        <div style={mensaje.tipo === 'exito' ? styles.mensajeExito : styles.mensajeError}>
                            {mensaje.texto}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div style={styles.campo}>
                            <label>Nombre Completo</label>
                            <input type="text" value={formData.nombre} onChange={e => setFormData({...formData, nombre: e.target.value})} style={styles.input} required />
                        </div>
                        <div style={styles.campo}>
                            <label>Email</label>
                            <input type="email" value={usuario?.email} disabled style={{...styles.input, backgroundColor: '#f5f5f5'}} />
                        </div>
                        <div style={styles.campo}>
                            <label>Teléfono</label>
                            <input type="tel" value={formData.telefono} onChange={e => setFormData({...formData, telefono: e.target.value})} style={styles.input} />
                        </div>
                        <div style={styles.campo}>
                            <label>Dirección</label>
                            <input type="text" value={formData.direccion} onChange={e => setFormData({...formData, direccion: e.target.value})} style={styles.input} />
                        </div>
                        <div style={styles.campo}>
                            <label>Rol</label>
                            <input type="text" value={usuario?.rol} disabled style={{...styles.input, backgroundColor: '#f5f5f5'}} />
                        </div>
                        <button type="submit" style={styles.botonGuardar}>💾 Guardar Cambios</button>
                    </form>
                </div>
            </div>
        </div>
    );
};

const styles = {
    container: { minHeight: '100vh', backgroundColor: '#f5f5f5' },
    header: { backgroundColor: '#2c3e50', color: 'white', padding: '15px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' },
    logo: { fontSize: 20, fontWeight: 'bold' },
    headerInfo: { display: 'flex', alignItems: 'center', gap: 15 },
    rol: { backgroundColor: '#34495e', padding: '5px 10px', borderRadius: 5, fontSize: 12 },
    botonVolver: { backgroundColor: '#3498db', color: 'white', border: 'none', padding: '8px 15px', borderRadius: 5, cursor: 'pointer' },
    botonCerrar: { backgroundColor: '#e74c3c', color: 'white', border: 'none', padding: '8px 15px', borderRadius: 5, cursor: 'pointer' },
    main: { maxWidth: 600, margin: '40px auto', padding: '0 20px' },
    card: { backgroundColor: 'white', borderRadius: 10, padding: 30, boxShadow: '0 2px 10px rgba(0,0,0,0.1)' },
    subtitulo: { color: '#7f8c8d', marginBottom: 30, textAlign: 'center' },
    campo: { marginBottom: 20 },
    input: { width: '100%', padding: 12, border: '1px solid #ddd', borderRadius: 5, fontSize: 14 },
    botonGuardar: { width: '100%', padding: 12, backgroundColor: '#27ae60', color: 'white', border: 'none', borderRadius: 5, fontSize: 16, cursor: 'pointer' },
    mensajeExito: { backgroundColor: '#d4edda', color: '#155724', padding: 12, borderRadius: 5, marginBottom: 20 },
    mensajeError: { backgroundColor: '#f8d7da', color: '#721c24', padding: 12, borderRadius: 5, marginBottom: 20 },
    cargando: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontSize: 20 }
};

export default MiPerfil;