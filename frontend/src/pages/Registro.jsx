import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

const Registro = ({ setUsuario }) => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        nombre: '',
        email: '',
        password: '',
        confirmPassword: '',
        telefono: '',
        direccion: ''
    });
    const [error, setError] = useState('');
    const [exito, setExito] = useState('');
    const [cargando, setCargando] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.nombre.trim()) {
            setError('El nombre es requerido');
            return;
        }
        
        if (!formData.email.trim()) {
            setError('El email es requerido');
            return;
        }
        
        if (formData.password.length < 6) {
            setError('La contraseña debe tener al menos 6 caracteres');
            return;
        }
        
        if (formData.password !== formData.confirmPassword) {
            setError('Las contraseñas no coinciden');
            return;
        }
        
        setCargando(true);
        
        try {
            const response = await api.post('/auth/registro', {
                nombre: formData.nombre,
                email: formData.email,
                password: formData.password,
                telefono: formData.telefono,
                direccion: formData.direccion
            });
            
            if (response.data.success) {
                localStorage.setItem('token', response.data.token);
                localStorage.setItem('usuario', JSON.stringify(response.data.usuario));
                setUsuario(response.data.usuario);
                setExito('¡Registro exitoso! Redirigiendo...');
                
                setTimeout(() => {
                    navigate('/ventas');
                }, 2000);
            }
        } catch (error) {
            const mensaje = error.response?.data?.error || 'Error al registrar usuario';
            setError(mensaje);
        } finally {
            setCargando(false);
        }
    };

    const estilos = {
        container: {
            maxWidth: 500,
            margin: '50px auto',
            padding: 30,
            border: '1px solid #ddd',
            borderRadius: 10,
            boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
            backgroundColor: '#fff'
        },
        titulo: {
            textAlign: 'center',
            color: '#2c3e50',
            marginBottom: 10
        },
        subtitulo: {
            textAlign: 'center',
            color: '#7f8c8d',
            marginBottom: 30
        },
        grupo: {
            marginBottom: 20
        },
        label: {
            display: 'block',
            marginBottom: 5,
            fontWeight: 'bold',
            color: '#34495e'
        },
        input: {
            width: '100%',
            padding: '10px',
            border: '1px solid #ddd',
            borderRadius: 5,
            fontSize: '16px'
        },
        boton: {
            width: '100%',
            padding: '12px',
            backgroundColor: '#27ae60',
            color: 'white',
            border: 'none',
            borderRadius: 5,
            fontSize: '16px',
            cursor: 'pointer',
            marginTop: 10
        },
        botonDisabled: {
            backgroundColor: '#95a5a6',
            cursor: 'not-allowed'
        },
        error: {
            backgroundColor: '#fee',
            border: '1px solid #fcc',
            color: '#c0392b',
            padding: '10px',
            borderRadius: 5,
            marginBottom: 20
        },
        exito: {
            backgroundColor: '#efe',
            border: '1px solid #cfc',
            color: '#27ae60',
            padding: '10px',
            borderRadius: 5,
            marginBottom: 20
        },
        enlace: {
            textAlign: 'center',
            marginTop: 20,
            color: '#3498db',
            textDecoration: 'none'
        }
    };

    return (
        <div style={estilos.container}>
            <h1 style={estilos.titulo}>📋 Botica Nova Salud</h1>
            <h2 style={estilos.subtitulo}>Crear Cuenta Nueva</h2>
            
            {error && <div style={estilos.error}>{error}</div>}
            {exito && <div style={estilos.exito}>{exito}</div>}
            
            <form onSubmit={handleSubmit}>
                <div style={estilos.grupo}>
                    <label style={estilos.label}>Nombre Completo *</label>
                    <input
                        type="text"
                        name="nombre"
                        value={formData.nombre}
                        onChange={handleChange}
                        style={estilos.input}
                        placeholder="Ej: Juan Pérez"
                        required
                    />
                </div>
                
                <div style={estilos.grupo}>
                    <label style={estilos.label}>Email *</label>
                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        style={estilos.input}
                        placeholder="ejemplo@correo.com"
                        required
                    />
                </div>
                
                <div style={estilos.grupo}>
                    <label style={estilos.label}>Contraseña * (mínimo 6 caracteres)</label>
                    <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        style={estilos.input}
                        placeholder="********"
                        required
                    />
                </div>
                
                <div style={estilos.grupo}>
                    <label style={estilos.label}>Confirmar Contraseña *</label>
                    <input
                        type="password"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        style={estilos.input}
                        placeholder="********"
                        required
                    />
                </div>
                
                <div style={estilos.grupo}>
                    <label style={estilos.label}>Teléfono (opcional)</label>
                    <input
                        type="tel"
                        name="telefono"
                        value={formData.telefono}
                        onChange={handleChange}
                        style={estilos.input}
                        placeholder="999 999 999"
                    />
                </div>
                
                <div style={estilos.grupo}>
                    <label style={estilos.label}>Dirección (opcional)</label>
                    <input
                        type="text"
                        name="direccion"
                        value={formData.direccion}
                        onChange={handleChange}
                        style={estilos.input}
                        placeholder="Tu dirección"
                    />
                </div>
                
                <button
                    type="submit"
                    disabled={cargando}
                    style={{
                        ...estilos.boton,
                        ...(cargando ? estilos.botonDisabled : {})
                    }}
                >
                    {cargando ? 'Registrando...' : 'Registrarse'}
                </button>
            </form>
            
            <div style={estilos.enlace}>
                <Link to="/login">¿Ya tienes cuenta? Inicia Sesión aquí</Link>
            </div>
        </div>
    );
};

export default Registro;