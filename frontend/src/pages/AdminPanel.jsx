import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const AdminPanel = () => {
    const navigate = useNavigate();
    const [usuario, setUsuario] = useState(null);
    const [usuarios, setUsuarios] = useState([]);
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [mensaje, setMensaje] = useState(null);
    const [activeTab, setActiveTab] = useState('productos');
    
    // Notificaciones
    const [notificaciones, setNotificaciones] = useState([]);
    const [mostrarNotificaciones, setMostrarNotificaciones] = useState(false);
    
    // Modal productos
    const [mostrarModalProducto, setMostrarModalProducto] = useState(false);
    const [productoEditando, setProductoEditando] = useState(null);
    const [nuevoProducto, setNuevoProducto] = useState({
        codigo: '', nombre: '', precio_venta: '', stock: '', stock_minimo: '', fecha_vencimiento: ''
    });
    
    // Modal editar usuario
    const [mostrarModalEditarUsuario, setMostrarModalEditarUsuario] = useState(false);
    const [usuarioEditando, setUsuarioEditando] = useState(null);

    useEffect(() => {
        const usuarioGuardado = localStorage.getItem('usuario');
        if (!usuarioGuardado) {
            navigate('/login');
            return;
        }
        const user = JSON.parse(usuarioGuardado);
        if (user.rol !== 'admin' && user.rol !== 'super_admin') {
            navigate('/ventas');
            return;
        }
        setUsuario(user);
        cargarUsuarios();
        cargarProductos();
        cargarNotificaciones();
        setCargando(false);
    }, []);

    const cargarUsuarios = async () => {
        try {
            const response = await api.get('/auth/usuarios');
            setUsuarios(response.data);
        } catch (error) {
            setUsuarios([
                { id: 1, nombre: 'Super Administrador', email: 'superadmin@novasalud.com', rol: 'super_admin', bloqueado: false, telefono: '', direccion: '' },
                { id: 2, nombre: 'Administrador', email: 'admin@novasalud.com', rol: 'admin', bloqueado: false, telefono: '', direccion: '' },
                { id: 3, nombre: 'Cliente Demo', email: 'cliente@test.com', rol: 'cliente', bloqueado: false, telefono: '', direccion: '' }
            ]);
        }
    };

    const cargarProductos = async () => {
        try {
            const response = await api.get('/auth/productos');
            setProductos(response.data);
        } catch (error) {
            setProductos([
                { id: 1, codigo: 'MED001', nombre: 'Paracetamol 500mg', precio_venta: 8.50, stock: 100, stock_minimo: 10, fecha_vencimiento: '2026-06-15' }
            ]);
        }
    };

    const cargarNotificaciones = async () => {
        try {
            const response = await api.get('/auth/notificaciones');
            setNotificaciones(response.data);
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const contarNoLeidas = () => notificaciones.filter(n => !n.leida).length;

    const marcarComoLeida = async (id) => {
        try {
            await api.put(`/auth/notificaciones/${id}/leer`);
            cargarNotificaciones();
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const estaVencido = (fecha) => {
        if (!fecha) return false;
        const hoy = new Date().toISOString().split('T')[0];
        return fecha < hoy;
    };

    const agregarProducto = () => {
        if (!nuevoProducto.codigo || !nuevoProducto.nombre || !nuevoProducto.precio_venta) {
            setMensaje({ texto: 'Complete los campos requeridos', tipo: 'error' });
            setTimeout(() => setMensaje(null), 3000);
            return;
        }
        
        const producto = {
            id: productos.length + 1,
            codigo: nuevoProducto.codigo,
            nombre: nuevoProducto.nombre,
            precio_venta: parseFloat(nuevoProducto.precio_venta),
            stock: parseInt(nuevoProducto.stock) || 0,
            stock_minimo: parseInt(nuevoProducto.stock_minimo) || 5,
            fecha_vencimiento: nuevoProducto.fecha_vencimiento || null
        };
        
        setProductos([...productos, producto]);
        setMensaje({ texto: `✅ Producto "${producto.nombre}" agregado`, tipo: 'exito' });
        setTimeout(() => setMensaje(null), 3000);
        
        setNuevoProducto({ codigo: '', nombre: '', precio_venta: '', stock: '', stock_minimo: '', fecha_vencimiento: '' });
        setMostrarModalProducto(false);
    };

    const editarProducto = () => {
        if (!productoEditando) return;
        setProductos(productos.map(p => p.id === productoEditando.id ? productoEditando : p));
        setMensaje({ texto: `✏️ Producto "${productoEditando.nombre}" actualizado`, tipo: 'exito' });
        setTimeout(() => setMensaje(null), 3000);
        setProductoEditando(null);
        setMostrarModalProducto(false);
    };

    const eliminarProducto = (id, nombre) => {
        if (window.confirm(`¿Eliminar el producto "${nombre}"?`)) {
            setProductos(productos.filter(p => p.id !== id));
            setMensaje({ texto: `🗑️ Producto "${nombre}" eliminado`, tipo: 'exito' });
            setTimeout(() => setMensaje(null), 3000);
        }
    };

    const retirarProductoVencido = (id, nombre) => {
        if (window.confirm(`¿Retirar el producto vencido "${nombre}"?`)) {
            setProductos(productos.filter(p => p.id !== id));
            setMensaje({ texto: `✅ Producto vencido "${nombre}" retirado`, tipo: 'exito' });
            setTimeout(() => setMensaje(null), 3000);
        }
    };

    const toggleBloqueo = async (id, bloquear, nombre) => {
        try {
            await api.put(`/auth/usuarios/${id}/bloquear`, { bloquear });
            setUsuarios(usuarios.map(u => u.id === id ? { ...u, bloqueado: bloquear } : u));
            setMensaje({ texto: `${bloquear ? '🔒 Usuario bloqueado' : '🔓 Usuario desbloqueado'}: ${nombre}`, tipo: 'exito' });
            setTimeout(() => setMensaje(null), 3000);
            cargarNotificaciones();
        } catch (error) {
            setUsuarios(usuarios.map(u => u.id === id ? { ...u, bloqueado: bloquear } : u));
            setMensaje({ texto: `${bloquear ? '🔒 Usuario bloqueado' : '🔓 Usuario desbloqueado'}: ${nombre}`, tipo: 'exito' });
            setTimeout(() => setMensaje(null), 3000);
        }
    };

    const editarUsuarioAdmin = async () => {
        if (!usuarioEditando) return;
        
        try {
            await api.put(`/auth/usuarios/${usuarioEditando.id}/editar`, {
                nombre: usuarioEditando.nombre,
                telefono: usuarioEditando.telefono,
                direccion: usuarioEditando.direccion
            });
            
            setUsuarios(usuarios.map(u => u.id === usuarioEditando.id ? usuarioEditando : u));
            setMensaje({ texto: `✏️ Usuario "${usuarioEditando.nombre}" actualizado`, tipo: 'exito' });
            setTimeout(() => setMensaje(null), 3000);
            setMostrarModalEditarUsuario(false);
            setUsuarioEditando(null);
            cargarNotificaciones();
        } catch (error) {
            setMensaje({ texto: 'Error al actualizar usuario', tipo: 'error' });
            setTimeout(() => setMensaje(null), 3000);
        }
    };

    const cerrarSesion = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        navigate('/login');
    };

    const totalProductos = productos.length;
    const stockBajo = productos.filter(p => p.stock <= p.stock_minimo).length;
    const productosVencidos = productos.filter(p => estaVencido(p.fecha_vencimiento)).length;
    const totalUsuarios = usuarios.length;
    const clientesActivos = usuarios.filter(u => u.rol === 'cliente' && !u.bloqueado).length;
    const valorInventario = productos.reduce((sum, p) => sum + (p.precio_venta * p.stock), 0);

    if (cargando) {
        return <div style={styles.cargando}>Cargando...</div>;
    }

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h2>👑 Panel de Administración - Nova Salud</h2>
                <div style={styles.headerInfo}>
                    <button onClick={() => setMostrarNotificaciones(!mostrarNotificaciones)} style={styles.botonNotificaciones}>
                        🔔 {contarNoLeidas() > 0 && <span style={styles.badgeNotificacion}>{contarNoLeidas()}</span>}
                    </button>
                    <span>👤 {usuario?.nombre} ({usuario?.rol})</span>
                    <button onClick={cerrarSesion} style={styles.botonCerrar}>🚪 Cerrar Sesión</button>
                </div>
            </div>

            {mostrarNotificaciones && (
                <div style={styles.panelNotificaciones}>
                    <h4>📢 Notificaciones</h4>
                    {notificaciones.length === 0 ? <p>No hay notificaciones</p> : 
                        notificaciones.map(n => (
                            <div key={n.id} onClick={() => !n.leida && marcarComoLeida(n.id)} style={n.leida ? styles.notificacionLeida : styles.notificacionNoLeida}>
                                {n.mensaje} <small>{new Date(n.fecha).toLocaleString()}</small>
                            </div>
                        ))
                    }
                    <button onClick={() => setMostrarNotificaciones(false)} style={styles.botonCerrarPanel}>Cerrar</button>
                </div>
            )}

            <div style={styles.tabs}>
                <button onClick={() => setActiveTab('productos')} style={{...styles.tab, ...(activeTab === 'productos' ? styles.tabActivo : {})}}>📦 Productos</button>
                <button onClick={() => setActiveTab('usuarios')} style={{...styles.tab, ...(activeTab === 'usuarios' ? styles.tabActivo : {})}}>👥 Usuarios</button>
                <button onClick={() => setActiveTab('reportes')} style={{...styles.tab, ...(activeTab === 'reportes' ? styles.tabActivo : {})}}>📈 Reportes</button>
                <button onClick={() => setActiveTab('vencimiento')} style={{...styles.tab, ...(activeTab === 'vencimiento' ? styles.tabActivo : {})}}>📅 Vencimiento</button>
                <button onClick={() => setActiveTab('configuracion')} style={{...styles.tab, ...(activeTab === 'configuracion' ? styles.tabActivo : {})}}>⚙️ Configuración</button>
            </div>

            <div style={styles.main}>
                {mensaje && (
                    <div style={mensaje.tipo === 'exito' ? styles.mensajeExito : styles.mensajeError}>
                        {mensaje.texto}
                    </div>
                )}

                {/* PRODUCTOS */}
                {activeTab === 'productos' && (
                    <div style={styles.card}>
                        <div style={styles.cardHeader}>
                            <h3>📦 Gestión de Productos</h3>
                            <button onClick={() => { setProductoEditando(null); setNuevoProducto({ codigo: '', nombre: '', precio_venta: '', stock: '', stock_minimo: '', fecha_vencimiento: '' }); setMostrarModalProducto(true); }} style={styles.botonAgregar}>+ Nuevo Producto</button>
                        </div>
                        <div style={styles.tablaContainer}>
                            <table style={styles.tabla}>
                                <thead>
                                    <tr><th>Código</th><th>Nombre</th><th>Precio</th><th>Stock</th><th>Mínimo</th><th>Fecha Vencimiento</th><th>Estado</th><th>Acciones</th></tr>
                                </thead>
                                <tbody>
                                    {productos.map(p => (
                                        <tr key={p.id} style={estaVencido(p.fecha_vencimiento) ? styles.filaVencida : {}}>
                                            <td>{p.codigo}</td>
                                            <td>{p.nombre}</td>
                                            <td>S/ {p.precio_venta?.toFixed(2)}</td>
                                            <td style={p.stock <= p.stock_minimo ? { color: '#e74c3c' } : {}}>{p.stock}</td>
                                            <td>{p.stock_minimo}</td>
                                            <td>{p.fecha_vencimiento || '-'}</td>
                                            <td>{estaVencido(p.fecha_vencimiento) ? <span style={styles.badgeVencido}>VENCIDO</span> : <span style={styles.badgeNormal}>Activo</span>}</td>
                                            <td>
                                                <button onClick={() => { setProductoEditando(p); setMostrarModalProducto(true); }} style={styles.botonEditar}>✏️</button>
                                                <button onClick={() => eliminarProducto(p.id, p.nombre)} style={styles.botonEliminar}>🗑️</button>
                                                {estaVencido(p.fecha_vencimiento) && <button onClick={() => retirarProductoVencido(p.id, p.nombre)} style={styles.botonRetirar}>🚫 Retirar</button>}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* USUARIOS */}
                {activeTab === 'usuarios' && (
                    <div style={styles.card}>
                        <h3>👥 Gestión de Usuarios</h3>
                        <div style={styles.tablaContainer}>
                            <table style={styles.tabla}>
                                <thead>
                                    <tr><th>ID</th><th>Nombre</th><th>Email</th><th>Rol</th><th>Teléfono</th><th>Dirección</th><th>Estado</th><th>Acciones</th></tr>
                                </thead>
                                <tbody>
                                    {usuarios.map(u => (
                                        <tr key={u.id}>
                                            <td>{u.id}</td>
                                            <td>{u.nombre}</td>
                                            <td>{u.email}</td>
                                            <td><span style={u.rol === 'admin' || u.rol === 'super_admin' ? styles.badgeAdmin : styles.badgeCliente}>{u.rol}</span></td>
                                            <td>{u.telefono || '-'}</td>
                                            <td>{u.direccion || '-'}</td>
                                            <td><span style={u.bloqueado ? styles.badgeBloqueado : styles.badgeActivo}>{u.bloqueado ? '🔴 Bloqueado' : '🟢 Activo'}</span></td>
                                            <td>
                                                {u.id !== usuario?.id && (
                                                    <>
                                                        <button onClick={() => toggleBloqueo(u.id, !u.bloqueado, u.nombre)} style={u.bloqueado ? styles.botonDesbloquear : styles.botonBloquear}>
                                                            {u.bloqueado ? '🔓 Desbloquear' : '🔒 Bloquear'}
                                                        </button>
                                                        <button onClick={() => { setUsuarioEditando(u); setMostrarModalEditarUsuario(true); }} style={styles.botonEditar}>✏️</button>
                                                    </>
                                                )}
                                                {u.id === usuario?.id && <span style={{ fontSize: 12, color: '#95a5a6' }}>(tú)</span>}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* REPORTES */}
                {activeTab === 'reportes' && (
                    <div style={styles.card}>
                        <h3>📈 Reportes del Sistema</h3>
                        <div style={styles.reportesGrid}>
                            <div style={styles.reporteCard}><div style={styles.reporteValor}>{totalProductos}</div><div style={styles.reporteLabel}>Productos</div></div>
                            <div style={styles.reporteCard}><div style={styles.reporteValor}>{stockBajo}</div><div style={styles.reporteLabel}>Stock Bajo</div></div>
                            <div style={styles.reporteCard}><div style={styles.reporteValor}>{productosVencidos}</div><div style={styles.reporteLabel}>Vencidos</div></div>
                            <div style={styles.reporteCard}><div style={styles.reporteValor}>{totalUsuarios}</div><div style={styles.reporteLabel}>Usuarios</div></div>
                            <div style={styles.reporteCard}><div style={styles.reporteValor}>S/ {valorInventario.toFixed(2)}</div><div style={styles.reporteLabel}>Valor Inventario</div></div>
                        </div>
                    </div>
                )}

                {/* VENCIMIENTO */}
                {activeTab === 'vencimiento' && (
                    <div style={styles.card}>
                        <h3>📅 Control de Vencimiento</h3>
                        <div style={styles.tablaContainer}>
                            <table style={styles.tabla}>
                                <thead>
                                    <tr><th>Código</th><th>Nombre</th><th>Stock</th><th>Fecha Vencimiento</th><th>Estado</th><th>Acción</th></tr>
                                </thead>
                                <tbody>
                                    {productos.filter(p => p.fecha_vencimiento).map(p => {
                                        const vencido = estaVencido(p.fecha_vencimiento);
                                        return (
                                            <tr key={p.id} style={vencido ? styles.filaVencida : {}}>
                                                <td>{p.codigo}</td>
                                                <td>{p.nombre}</td>
                                                <td>{p.stock}</td>
                                                <td>{p.fecha_vencimiento}</td>
                                                <td>{vencido ? <span style={styles.badgeVencido}>❌ VENCIDO</span> : <span style={styles.badgeProximo}>⚠️ Vigente</span>}</td>
                                                <td>{vencido && <button onClick={() => retirarProductoVencido(p.id, p.nombre)} style={styles.botonRetirar}>🗑️ Retirar</button>}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* CONFIGURACIÓN */}
                {activeTab === 'configuracion' && (
                    <div style={styles.card}>
                        <h3>⚙️ Configuración</h3>
                        <div style={styles.configSection}>
                            <h4>Información de la Empresa</h4>
                            <p><strong>Nombre:</strong> Botica Nova Salud</p>
                            <p><strong>RUC:</strong> 20601234567</p>
                            <p><strong>Dirección:</strong> Av. Principal 123 - Lima</p>
                            <p><strong>Teléfono:</strong> (01) 123-4567</p>
                            <hr />
                            <h4>Configuración General</h4>
                            <label><input type="checkbox" defaultChecked /> Notificaciones de stock bajo</label><br />
                            <label><input type="checkbox" defaultChecked /> Alertas de productos por vencer</label><br />
                            <label><input type="checkbox" defaultChecked /> Requerir documento para ventas</label><br />
                            <hr />
                            <button style={styles.botonGuardar}>💾 Guardar Configuración</button>
                        </div>
                    </div>
                )}
            </div>

            {/* MODAL PRODUCTO */}
            {mostrarModalProducto && (
                <div style={styles.modal} onClick={() => setMostrarModalProducto(false)}>
                    <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
                        <h3>{productoEditando ? '✏️ Editar Producto' : '➕ Nuevo Producto'}</h3>
                        <input type="text" placeholder="Código" value={productoEditando ? productoEditando.codigo : nuevoProducto.codigo} onChange={e => productoEditando ? setProductoEditando({...productoEditando, codigo: e.target.value}) : setNuevoProducto({...nuevoProducto, codigo: e.target.value})} style={styles.modalInput} />
                        <input type="text" placeholder="Nombre" value={productoEditando ? productoEditando.nombre : nuevoProducto.nombre} onChange={e => productoEditando ? setProductoEditando({...productoEditando, nombre: e.target.value}) : setNuevoProducto({...nuevoProducto, nombre: e.target.value})} style={styles.modalInput} />
                        <input type="number" placeholder="Precio" value={productoEditando ? productoEditando.precio_venta : nuevoProducto.precio_venta} onChange={e => productoEditando ? setProductoEditando({...productoEditando, precio_venta: parseFloat(e.target.value)}) : setNuevoProducto({...nuevoProducto, precio_venta: e.target.value})} style={styles.modalInput} />
                        <input type="number" placeholder="Stock" value={productoEditando ? productoEditando.stock : nuevoProducto.stock} onChange={e => productoEditando ? setProductoEditando({...productoEditando, stock: parseInt(e.target.value)}) : setNuevoProducto({...nuevoProducto, stock: e.target.value})} style={styles.modalInput} />
                        <input type="number" placeholder="Stock Mínimo" value={productoEditando ? productoEditando.stock_minimo : nuevoProducto.stock_minimo} onChange={e => productoEditando ? setProductoEditando({...productoEditando, stock_minimo: parseInt(e.target.value)}) : setNuevoProducto({...nuevoProducto, stock_minimo: e.target.value})} style={styles.modalInput} />
                        <input type="date" placeholder="Fecha Vencimiento" value={productoEditando ? productoEditando.fecha_vencimiento : nuevoProducto.fecha_vencimiento} onChange={e => productoEditando ? setProductoEditando({...productoEditando, fecha_vencimiento: e.target.value}) : setNuevoProducto({...nuevoProducto, fecha_vencimiento: e.target.value})} style={styles.modalInput} />
                        <div style={styles.modalButtons}>
                            <button onClick={productoEditando ? editarProducto : agregarProducto} style={styles.botonGuardarModal}>Guardar</button>
                            <button onClick={() => setMostrarModalProducto(false)} style={styles.botonCancelar}>Cancelar</button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL EDITAR USUARIO */}
            {mostrarModalEditarUsuario && usuarioEditando && (
                <div style={styles.modal} onClick={() => setMostrarModalEditarUsuario(false)}>
                    <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
                        <h3>✏️ Editar Usuario</h3>
                        <input type="text" placeholder="Nombre" value={usuarioEditando.nombre} onChange={e => setUsuarioEditando({...usuarioEditando, nombre: e.target.value})} style={styles.modalInput} />
                        <input type="email" placeholder="Email" value={usuarioEditando.email} disabled style={{...styles.modalInput, backgroundColor: '#f5f5f5'}} />
                        <input type="text" placeholder="Teléfono" value={usuarioEditando.telefono || ''} onChange={e => setUsuarioEditando({...usuarioEditando, telefono: e.target.value})} style={styles.modalInput} />
                        <input type="text" placeholder="Dirección" value={usuarioEditando.direccion || ''} onChange={e => setUsuarioEditando({...usuarioEditando, direccion: e.target.value})} style={styles.modalInput} />
                        <div style={styles.modalButtons}>
                            <button onClick={editarUsuarioAdmin} style={styles.botonGuardarModal}>Guardar</button>
                            <button onClick={() => setMostrarModalEditarUsuario(false)} style={styles.botonCancelar}>Cancelar</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const styles = {
    container: { minHeight: '100vh', backgroundColor: '#f0f2f5' },
    header: { backgroundColor: '#2c3e50', color: 'white', padding: '15px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
    headerInfo: { display: 'flex', alignItems: 'center', gap: 15 },
    botonCerrar: { backgroundColor: '#e74c3c', color: 'white', border: 'none', padding: '8px 15px', borderRadius: 5, cursor: 'pointer' },
    botonNotificaciones: { backgroundColor: '#34495e', color: 'white', border: 'none', padding: '8px 12px', borderRadius: 5, cursor: 'pointer', position: 'relative' },
    badgeNotificacion: { position: 'absolute', top: -5, right: -5, backgroundColor: '#e74c3c', color: 'white', borderRadius: '50%', padding: '2px 6px', fontSize: 10 },
    panelNotificaciones: { position: 'absolute', top: 70, right: 20, backgroundColor: 'white', borderRadius: 10, padding: 15, width: 350, maxHeight: 400, overflow: 'auto', boxShadow: '0 2px 10px rgba(0,0,0,0.2)', zIndex: 1000 },
    notificacionNoLeida: { backgroundColor: '#e3f2fd', padding: 10, marginBottom: 10, borderRadius: 5, cursor: 'pointer' },
    notificacionLeida: { backgroundColor: '#f5f5f5', padding: 10, marginBottom: 10, borderRadius: 5, opacity: 0.7 },
    botonCerrarPanel: { width: '100%', padding: 8, backgroundColor: '#95a5a6', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer', marginTop: 10 },
    tabs: { display: 'flex', backgroundColor: 'white', borderBottom: '1px solid #ddd', padding: '0 20px', flexWrap: 'wrap' },
    tab: { padding: '12px 24px', fontSize: 14, border: 'none', backgroundColor: 'transparent', cursor: 'pointer', borderBottom: '3px solid transparent' },
    tabActivo: { borderBottomColor: '#3498db', color: '#3498db', fontWeight: 'bold' },
    main: { maxWidth: 1400, margin: '20px auto', padding: '0 20px' },
    card: { backgroundColor: 'white', borderRadius: 10, padding: 20, marginBottom: 20, boxShadow: '0 2px 5px rgba(0,0,0,0.1)' },
    cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap' },
    tablaContainer: { overflowX: 'auto' },
    tabla: { width: '100%', borderCollapse: 'collapse' },
    filaVencida: { backgroundColor: '#fff5f5' },
    badgeAdmin: { backgroundColor: '#3498db', color: 'white', padding: '3px 8px', borderRadius: 12, fontSize: 12 },
    badgeCliente: { backgroundColor: '#27ae60', color: 'white', padding: '3px 8px', borderRadius: 12, fontSize: 12 },
    badgeActivo: { color: '#27ae60', fontWeight: 'bold' },
    badgeBloqueado: { color: '#e74c3c', fontWeight: 'bold' },
    badgeNormal: { backgroundColor: '#27ae60', color: 'white', padding: '3px 8px', borderRadius: 12, fontSize: 12 },
    badgeVencido: { color: '#e74c3c', fontWeight: 'bold' },
    badgeProximo: { color: '#f39c12' },
    botonAgregar: { backgroundColor: '#27ae60', color: 'white', border: 'none', padding: '8px 15px', borderRadius: 5, cursor: 'pointer' },
    botonEditar: { backgroundColor: '#3498db', color: 'white', border: 'none', padding: '5px 10px', borderRadius: 5, cursor: 'pointer', marginRight: 5 },
    botonEliminar: { backgroundColor: '#e74c3c', color: 'white', border: 'none', padding: '5px 10px', borderRadius: 5, cursor: 'pointer', marginRight: 5 },
    botonRetirar: { backgroundColor: '#e74c3c', color: 'white', border: 'none', padding: '5px 10px', borderRadius: 5, cursor: 'pointer' },
    botonBloquear: { backgroundColor: '#e74c3c', color: 'white', border: 'none', padding: '5px 10px', borderRadius: 5, cursor: 'pointer', marginRight: 5 },
    botonDesbloquear: { backgroundColor: '#27ae60', color: 'white', border: 'none', padding: '5px 10px', borderRadius: 5, cursor: 'pointer', marginRight: 5 },
    botonGuardar: { backgroundColor: '#3498db', color: 'white', border: 'none', padding: '10px 20px', borderRadius: 5, cursor: 'pointer' },
    mensajeExito: { backgroundColor: '#d4edda', color: '#155724', padding: 12, borderRadius: 5, marginBottom: 20 },
    mensajeError: { backgroundColor: '#f8d7da', color: '#721c24', padding: 12, borderRadius: 5, marginBottom: 20 },
    cargando: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontSize: 20 },
    reportesGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 20, marginBottom: 30 },
    reporteCard: { backgroundColor: '#f8f9fa', borderRadius: 10, padding: 20, textAlign: 'center', border: '1px solid #e9ecef' },
    reporteValor: { fontSize: 32, fontWeight: 'bold', color: '#2c3e50' },
    reporteLabel: { fontSize: 14, color: '#7f8c8d', marginTop: 8 },
    configSection: { padding: 20, backgroundColor: '#f8f9fa', borderRadius: 10 },
    modal: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
    modalContent: { backgroundColor: 'white', borderRadius: 10, padding: 30, width: '90%', maxWidth: 500 },
    modalInput: { width: '100%', padding: 12, marginBottom: 15, border: '1px solid #ddd', borderRadius: 5 },
    modalButtons: { display: 'flex', gap: 10, marginTop: 10 },
    botonGuardarModal: { backgroundColor: '#27ae60', color: 'white', border: 'none', padding: '10px 20px', borderRadius: 5, cursor: 'pointer' },
    botonCancelar: { backgroundColor: '#95a5a6', color: 'white', border: 'none', padding: '10px 20px', borderRadius: 5, cursor: 'pointer' }
};

export default AdminPanel;