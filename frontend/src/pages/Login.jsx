import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

const Login = ({ setUsuario }) => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [intentosRestantes, setIntentosRestantes] = useState(null);
    const [tiempoBloqueo, setTiempoBloqueo] = useState(null);
    const [cargando, setCargando] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setCargando(true);
        setError('');

        try {
            const response = await api.post('/auth/login', formData);
            
            if (response.data.success) {
                localStorage.setItem('token', response.data.token);
                localStorage.setItem('usuario', JSON.stringify(response.data.usuario));
                setUsuario(response.data.usuario);
                
                // Redirigir según rol
                if (response.data.usuario.rol === 'super_admin' || response.data.usuario.rol === 'admin') {
                    navigate('/admin');
                } else {
                    navigate('/ventas');
                }
            }
        } catch (error) {
            const mensaje = error.response?.data;
            
            if (mensaje?.bloqueada_temporal) {
                setError(mensaje.error);
                let tiempo = mensaje.tiempo_restante || 30;
                const intervalo = setInterval(() => {
                    tiempo--;
                    setTiempoBloqueo(tiempo);
                    if (tiempo <= 0) {
                        clearInterval(intervalo);
                        setTiempoBloqueo(null);
                        setError('');
                    }
                }, 60000);
            } else if (mensaje?.bloqueada) {
                setError(mensaje.error);
            } else if (mensaje?.intentos_restantes) {
                setIntentosRestantes(mensaje.intentos_restantes);
                setError(mensaje.error);
            } else {
                setError(mensaje?.error || 'Error al iniciar sesión');
            }
        } finally {
            setCargando(false);
        }
    };

    const estilos = {
        container: {
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#f0f2f5',
            padding: '20px'
        },
        card: {
            maxWidth: '450px',
            width: '100%',
            backgroundColor: 'white',
            borderRadius: '10px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
            padding: '40px'
        },
        titulo: {
            textAlign: 'center',
            fontSize: '28px',
            color: '#2c3e50',
            marginBottom: '10px'
        },
        subtitulo: {
            textAlign: 'center',
            fontSize: '18px',
            color: '#7f8c8d',
            marginBottom: '30px'
        },
        grupo: {
            marginBottom: '20px'
        },
        label: {
            display: 'block',
            marginBottom: '8px',
            fontWeight: '500',
            color: '#34495e'
        },
        input: {
            width: '100%',
            padding: '12px',
            border: '1px solid #ddd',
            borderRadius: '5px',
            fontSize: '14px'
        },
        boton: {
            width: '100%',
            padding: '12px',
            backgroundColor: '#3498db',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: 'pointer'
        },
        botonDisabled: {
            backgroundColor: '#95a5a6',
            cursor: 'not-allowed'
        },
        error: {
            backgroundColor: '#fee',
            border: '1px solid #fcc',
            color: '#e74c3c',
            padding: '12px',
            borderRadius: '5px',
            marginBottom: '20px',
            fontSize: '14px'
        },
        warning: {
            backgroundColor: '#fff3cd',
            border: '1px solid #ffeaa7',
            color: '#856404',
            padding: '12px',
            borderRadius: '5px',
            marginBottom: '20px',
            fontSize: '14px'
        },
        enlace: {
            textAlign: 'center',
            marginTop: '20px',
            fontSize: '14px'
        },
        link: {
            color: '#3498db',
            textDecoration: 'none',
            fontWeight: '500'
        },
        credenciales: {
            marginTop: '30px',
            padding: '15px',
            backgroundColor: '#f8f9fa',
            borderRadius: '5px',
            fontSize: '12px',
            textAlign: 'center',
            color: '#6c757d'
        }
    };

    return (
        <div style={estilos.container}>
            <div style={estilos.card}>
                <h1 style={estilos.titulo}>🏥 Botica Nova Salud</h1>
                <h2 style={estilos.subtitulo}>Iniciar Sesión</h2>
                
                {error && (
                    <div style={error.includes('intentos') ? estilos.warning : estilos.error}>
                        ⚠️ {error}
                    </div>
                )}
                
                {intentosRestantes && (
                    <div style={estilos.warning}>
                        🔒 Intentos restantes: {intentosRestantes}
                    </div>
                )}
                
                {tiempoBloqueo && (
                    <div style={estilos.warning}>
                        ⏰ Desbloqueo en: {tiempoBloqueo} minutos
                    </div>
                )}
                
                <form onSubmit={handleSubmit}>
                    <div style={estilos.grupo}>
                        <label style={estilos.label}>📧 Correo Electrónico</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            style={estilos.input}
                            placeholder="usuario@ejemplo.com"
                            required
                            disabled={cargando || tiempoBloqueo}
                        />
                    </div>
                    
                    <div style={estilos.grupo}>
                        <label style={estilos.label}>🔒 Contraseña</label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            style={estilos.input}
                            placeholder="********"
                            required
                            disabled={cargando || tiempoBloqueo}
                        />
                    </div>
                    
                    <button
                        type="submit"
                        disabled={cargando || tiempoBloqueo}
                        style={{
                            ...estilos.boton,
                            ...((cargando || tiempoBloqueo) ? estilos.botonDisabled : {})
                        }}
                    >
                        {cargando ? '🔄 Ingresando...' : '🚪 Ingresar'}
                    </button>
                </form>
                
                <div style={estilos.enlace}>
                    ¿No tienes cuenta?{' '}
                    <Link to="/registro" style={estilos.link}>
                        Regístrate aquí
                    </Link>
                </div>
                
                <div style={estilos.credenciales}>
                    <strong>👥 Cuentas de prueba:</strong><br />
                    superadmin@novasalud.com / Super123<br />
                    admin@novasalud.com / Admin123<br />
                    vendedor1@novasalud.com / Vende123
                </div>
            </div>
        </div>
    );
};

export default Login;