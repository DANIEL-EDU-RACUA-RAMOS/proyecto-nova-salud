import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AdminPanel = () => {
    const navigate = useNavigate();
    const [usuario, setUsuario] = useState(null);
    const [activeTab, setActiveTab] = useState('productos');
    
    // Estados para productos
    const [productos, setProductos] = useState([
        { id: 1, codigo: 'MED001', nombre: 'Paracetamol 500mg', precio_venta: 8.50, stock: 100, stock_minimo: 10 },
        { id: 2, codigo: 'MED002', nombre: 'Ibuprofeno 400mg', precio_venta: 15.00, stock: 50, stock_minimo: 5 },
        { id: 3, codigo: 'MED003', nombre: 'Amoxicilina 500mg', precio_venta: 25.00, stock: 30, stock_minimo: 5 },
        { id: 4, codigo: 'VIT001', nombre: 'Vitamina C 1000mg', precio_venta: 35.00, stock: 75, stock_minimo: 10 },
        { id: 5, codigo: 'MED004', nombre: 'Omeprazol 20mg', precio_venta: 22.00, stock: 40, stock_minimo: 8 }
    ]);
    
    // Estados para usuarios
    const [usuarios, setUsuarios] = useState([
        { id: 1, nombre: 'Super Administrador', email: 'superadmin@novasalud.com', rol: 'super_admin', bloqueado: false, activo: true },
        { id: 2, nombre: 'Administrador', email: 'admin@novasalud.com', rol: 'admin', bloqueado: false, activo: true },
        { id: 3, nombre: 'Cliente Demo', email: 'cliente@test.com', rol: 'cliente', bloqueado: false, activo: true },
        { id: 4, nombre: 'Juan Pérez', email: 'juan@test.com', rol: 'cliente', bloqueado: false, activo: true },
        { id: 5, nombre: 'María López', email: 'maria@test.com', rol: 'cliente', bloqueado: true, activo: true }
    ]);
    
    // Estados para formularios
    const [mostrarModalProducto, setMostrarModalProducto] = useState(false);
    const [mostrarModalUsuario, setMostrarModalUsuario] = useState(false);
    const [productoEditando, setProductoEditando] = useState(null);
    const [usuarioEditando, setUsuarioEditando] = useState(null);
    const [mensaje, setMensaje] = useState(null);
    
    // Estado para nuevo producto
    const [nuevoProducto, setNuevoProducto] = useState({
        codigo: '', nombre: '', precio_venta: '', stock: '', stock_minimo: ''
    });
    
    // Estado para nuevo usuario
    const [nuevoUsuario, setNuevoUsuario] = useState({
        nombre: '', email: '', password: '', rol: 'cliente'
    });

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
    }, []);

    const mostrarMensaje = (texto, tipo) => {
        setMensaje({ texto, tipo });
        setTimeout(() => setMensaje(null), 3000);
    };

    // ==================== CRUD PRODUCTOS ====================
    const agregarProducto = () => {
        if (!nuevoProducto.codigo || !nuevoProducto.nombre || !nuevoProducto.precio_venta) {
            mostrarMensaje('Complete los campos requeridos', 'error');
            return;
        }
        
        const nuevoId = Math.max(...productos.map(p => p.id), 0) + 1;
        const producto = {
            id: nuevoId,
            codigo: nuevoProducto.codigo,
            nombre: nuevoProducto.nombre,
            precio_venta: parseFloat(nuevoProducto.precio_venta),
            stock: parseInt(nuevoProducto.stock) || 0,
            stock_minimo: parseInt(nuevoProducto.stock_minimo) || 5
        };
        
        setProductos([...productos, producto]);
        setNuevoProducto({ codigo: '', nombre: '', precio_venta: '', stock: '', stock_minimo: '' });
        setMostrarModalProducto(false);
        mostrarMensaje('Producto agregado correctamente', 'exito');
    };
    
    const editarProducto = () => {
        if (!productoEditando) return;
        setProductos(productos.map(p => p.id === productoEditando.id ? productoEditando : p));
        setProductoEditando(null);
        setMostrarModalProducto(false);
        mostrarMensaje('Producto actualizado', 'exito');
    };
    
    const eliminarProducto = (id) => {
        if (window.confirm('¿Eliminar este producto?')) {
            setProductos(productos.filter(p => p.id !== id));
            mostrarMensaje('Producto eliminado', 'exito');
        }
    };
    
    // ==================== CRUD USUARIOS ====================
    const agregarUsuario = () => {
        if (!nuevoUsuario.nombre || !nuevoUsuario.email || !nuevoUsuario.password) {
            mostrarMensaje('Complete los campos requeridos', 'error');
            return;
        }
        
        const nuevoId = Math.max(...usuarios.map(u => u.id), 0) + 1;
        const usuarioNuevo = {
            id: nuevoId,
            nombre: nuevoUsuario.nombre,
            email: nuevoUsuario.email,
            rol: nuevoUsuario.rol,
            bloqueado: false,
            activo: true
        };
        
        setUsuarios([...usuarios, usuarioNuevo]);
        setNuevoUsuario({ nombre: '', email: '', password: '', rol: 'cliente' });
        setMostrarModalUsuario(false);
        mostrarMensaje('Usuario creado correctamente', 'exito');
    };
    
    const toggleBloqueoUsuario = (id) => {
        setUsuarios(usuarios.map(u => 
            u.id === id ? { ...u, bloqueado: !u.bloqueado } : u
        ));
        mostrarMensaje('Estado de usuario actualizado', 'exito');
    };
    
    const eliminarUsuario = (id) => {
        if (id === usuario?.id) {
            mostrarMensaje('No puedes eliminar tu propia cuenta', 'error');
            return;
        }
        if (window.confirm('¿Eliminar este usuario?')) {
            setUsuarios(usuarios.filter(u => u.id !== id));
            mostrarMensaje('Usuario eliminado', 'exito');
        }
    };
    
    // ==================== REPORTES ====================
    const totalProductos = productos.length;
    const stockBajo = productos.filter(p => p.stock <= p.stock_minimo).length;
    const totalUsuarios = usuarios.length;
    const clientesActivos = usuarios.filter(u => u.rol === 'cliente' && !u.bloqueado).length;
    const valorInventario = productos.reduce((sum, p) => sum + (p.precio_venta * p.stock), 0);

    const cerrarSesion = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        navigate('/login');
    };

    if (!usuario) return <div style={styles.cargando}>Cargando...</div>;

    return (
        <div style={styles.container}>
            {/* Header */}
            <div style={styles.header}>
                <h2>👑 Panel de Administración - Nova Salud</h2>
                <div style={styles.headerInfo}>
                    <span>👤 {usuario.nombre} ({usuario.rol})</span>
                    <button onClick={cerrarSesion} style={styles.botonCerrar}>🚪 Cerrar Sesión</button>
                </div>
            </div>

            {/* Tabs de navegación */}
            <div style={styles.tabs}>
                <button onClick={() => setActiveTab('productos')} style={{...styles.tab, ...(activeTab === 'productos' ? styles.tabActivo : {})}}>📦 Productos</button>
                <button onClick={() => setActiveTab('usuarios')} style={{...styles.tab, ...(activeTab === 'usuarios' ? styles.tabActivo : {})}}>👥 Usuarios</button>
                <button onClick={() => setActiveTab('reportes')} style={{...styles.tab, ...(activeTab === 'reportes' ? styles.tabActivo : {})}}>📈 Reportes</button>
                <button onClick={() => setActiveTab('configuracion')} style={{...styles.tab, ...(activeTab === 'configuracion' ? styles.tabActivo : {})}}>⚙️ Configuración</button>
            </div>

            <div style={styles.main}>
                {mensaje && (
                    <div style={mensaje.tipo === 'exito' ? styles.mensajeExito : styles.mensajeError}>
                        {mensaje.texto}
                    </div>
                )}

                {/* ==================== TABLA DE PRODUCTOS ==================== */}
                {activeTab === 'productos' && (
                    <div style={styles.card}>
                        <div style={styles.cardHeader}>
                            <h3>📦 Gestión de Productos</h3>
                            <button onClick={() => { setProductoEditando(null); setNuevoProducto({ codigo: '', nombre: '', precio_venta: '', stock: '', stock_minimo: '' }); setMostrarModalProducto(true); }} style={styles.botonAgregar}>+ Nuevo Producto</button>
                        </div>
                        <div style={styles.tablaContainer}>
                            <table style={styles.tabla}>
                                <thead>
                                    <tr>
                                        <th>Código</th><th>Nombre</th><th>Precio</th><th>Stock</th><th>Mínimo</th><th>Estado</th><th>Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {productos.map(p => (
                                        <tr key={p.id}>
                                            <td>{p.codigo}</td>
                                            <td>{p.nombre}</td>
                                            <td>S/ {p.precio_venta.toFixed(2)}</td>
                                            <td style={p.stock <= p.stock_minimo ? { color: '#e74c3c', fontWeight: 'bold' } : {}}>{p.stock}</td>
                                            <td>{p.stock_minimo}</td>
                                            <td>{p.stock <= p.stock_minimo ? <span style={styles.badgeBajo}>⚠️ Stock Bajo</span> : <span style={styles.badgeBueno}>✅ Normal</span>}</td>
                                            <td>
                                                <button onClick={() => { setProductoEditando(p); setMostrarModalProducto(true); }} style={styles.botonEditar}>✏️</button>
                                                <button onClick={() => eliminarProducto(p.id)} style={styles.botonEliminar}>🗑️</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* ==================== TABLA DE USUARIOS ==================== */}
                {activeTab === 'usuarios' && (
                    <div style={styles.card}>
                        <div style={styles.cardHeader}>
                            <h3>👥 Gestión de Usuarios</h3>
                            <button onClick={() => { setUsuarioEditando(null); setNuevoUsuario({ nombre: '', email: '', password: '', rol: 'cliente' }); setMostrarModalUsuario(true); }} style={styles.botonAgregar}>+ Nuevo Usuario</button>
                        </div>
                        <div style={styles.tablaContainer}>
                            <table style={styles.tabla}>
                                <thead>
                                    <tr><th>ID</th><th>Nombre</th><th>Email</th><th>Rol</th><th>Estado</th><th>Acciones</th></tr>
                                </thead>
                                <tbody>
                                    {usuarios.map(u => (
                                        <tr key={u.id}>
                                            <td>{u.id}</td>
                                            <td>{u.nombre}</td>
                                            <td>{u.email}</td>
                                            <td><span style={u.rol === 'admin' || u.rol === 'super_admin' ? styles.badgeAdmin : styles.badgeCliente}>{u.rol}</span></td>
                                            <td><span style={u.bloqueado ? styles.badgeBloqueado : styles.badgeActivo}>{u.bloqueado ? '🔴 Bloqueado' : '🟢 Activo'}</span></td>
                                            <td>
                                                <button onClick={() => toggleBloqueoUsuario(u.id)} style={u.bloqueado ? styles.botonDesbloquear : styles.botonBloquear}>{u.bloqueado ? '🔓 Desbloquear' : '🔒 Bloquear'}</button>
                                                {u.id !== usuario.id && <button onClick={() => eliminarUsuario(u.id)} style={styles.botonEliminar}>🗑️</button>}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* ==================== REPORTES ==================== */}
                {activeTab === 'reportes' && (
                    <div style={styles.card}>
                        <h3>📈 Reportes del Sistema</h3>
                        <div style={styles.reportesGrid}>
                            <div style={styles.reporteCard}>
                                <div style={styles.reporteValor}>{totalProductos}</div>
                                <div style={styles.reporteLabel}>Productos Registrados</div>
                            </div>
                            <div style={styles.reporteCard}>
                                <div style={styles.reporteValor}>{stockBajo}</div>
                                <div style={styles.reporteLabel}>Productos con Stock Bajo</div>
                            </div>
                            <div style={styles.reporteCard}>
                                <div style={styles.reporteValor}>{totalUsuarios}</div>
                                <div style={styles.reporteLabel}>Usuarios Registrados</div>
                            </div>
                            <div style={styles.reporteCard}>
                                <div style={styles.reporteValor}>{clientesActivos}</div>
                                <div style={styles.reporteLabel}>Clientes Activos</div>
                            </div>
                            <div style={styles.reporteCard}>
                                <div style={styles.reporteValor}>S/ {valorInventario.toFixed(2)}</div>
                                <div style={styles.reporteLabel}>Valor del Inventario</div>
                            </div>
                        </div>
                        <h4 style={{ marginTop: 30 }}>📋 Productos con Stock Bajo</h4>
                        <div style={styles.tablaContainer}>
                            <table style={styles.tabla}>
                                <thead><tr><th>Código</th><th>Producto</th><th>Stock</th><th>Mínimo</th><th>Estado</th></tr></thead>
                                <tbody>
                                    {productos.filter(p => p.stock <= p.stock_minimo).map(p => (
                                        <tr key={p.id}><td>{p.codigo}</td><td>{p.nombre}</td><td style={{ color: '#e74c3c', fontWeight: 'bold' }}>{p.stock}</td><td>{p.stock_minimo}</td><td>⚠️ Reabastecer</td></tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* ==================== CONFIGURACIÓN ==================== */}
                {activeTab === 'configuracion' && (
                    <div style={styles.card}>
                        <h3>⚙️ Configuración del Sistema</h3>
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

            {/* Modal para Producto */}
            {mostrarModalProducto && (
                <div style={styles.modal} onClick={() => setMostrarModalProducto(false)}>
                    <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
                        <h3>{productoEditando ? '✏️ Editar Producto' : '➕ Nuevo Producto'}</h3>
                        <input type="text" placeholder="Código" value={productoEditando ? productoEditando.codigo : nuevoProducto.codigo} onChange={e => productoEditando ? setProductoEditando({...productoEditando, codigo: e.target.value}) : setNuevoProducto({...nuevoProducto, codigo: e.target.value})} style={styles.modalInput} />
                        <input type="text" placeholder="Nombre" value={productoEditando ? productoEditando.nombre : nuevoProducto.nombre} onChange={e => productoEditando ? setProductoEditando({...productoEditando, nombre: e.target.value}) : setNuevoProducto({...nuevoProducto, nombre: e.target.value})} style={styles.modalInput} />
                        <input type="number" placeholder="Precio" value={productoEditando ? productoEditando.precio_venta : nuevoProducto.precio_venta} onChange={e => productoEditando ? setProductoEditando({...productoEditando, precio_venta: parseFloat(e.target.value)}) : setNuevoProducto({...nuevoProducto, precio_venta: e.target.value})} style={styles.modalInput} />
                        <input type="number" placeholder="Stock" value={productoEditando ? productoEditando.stock : nuevoProducto.stock} onChange={e => productoEditando ? setProductoEditando({...productoEditando, stock: parseInt(e.target.value)}) : setNuevoProducto({...nuevoProducto, stock: e.target.value})} style={styles.modalInput} />
                        <input type="number" placeholder="Stock Mínimo" value={productoEditando ? productoEditando.stock_minimo : nuevoProducto.stock_minimo} onChange={e => productoEditando ? setProductoEditando({...productoEditando, stock_minimo: parseInt(e.target.value)}) : setNuevoProducto({...nuevoProducto, stock_minimo: e.target.value})} style={styles.modalInput} />
                        <div style={styles.modalButtons}>
                            <button onClick={productoEditando ? editarProducto : agregarProducto} style={styles.botonGuardar}>Guardar</button>
                            <button onClick={() => setMostrarModalProducto(false)} style={styles.botonCancelar}>Cancelar</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal para Usuario */}
            {mostrarModalUsuario && (
                <div style={styles.modal} onClick={() => setMostrarModalUsuario(false)}>
                    <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
                        <h3>➕ Nuevo Usuario</h3>
                        <input type="text" placeholder="Nombre completo" value={nuevoUsuario.nombre} onChange={e => setNuevoUsuario({...nuevoUsuario, nombre: e.target.value})} style={styles.modalInput} />
                        <input type="email" placeholder="Email" value={nuevoUsuario.email} onChange={e => setNuevoUsuario({...nuevoUsuario, email: e.target.value})} style={styles.modalInput} />
                        <input type="password" placeholder="Contraseña" value={nuevoUsuario.password} onChange={e => setNuevoUsuario({...nuevoUsuario, password: e.target.value})} style={styles.modalInput} />
                        <select value={nuevoUsuario.rol} onChange={e => setNuevoUsuario({...nuevoUsuario, rol: e.target.value})} style={styles.modalInput}>
                            <option value="cliente">Cliente</option>
                            {usuario.rol === 'super_admin' && <option value="admin">Administrador</option>}
                            {usuario.rol === 'super_admin' && <option value="super_admin">Super Admin</option>}
                        </select>
                        <div style={styles.modalButtons}>
                            <button onClick={agregarUsuario} style={styles.botonGuardar}>Crear Usuario</button>
                            <button onClick={() => setMostrarModalUsuario(false)} style={styles.botonCancelar}>Cancelar</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const styles = {
    container: { minHeight: '100vh', backgroundColor: '#f0f2f5' },
    header: { backgroundColor: '#2c3e50', color: 'white', padding: '15px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' },
    headerInfo: { display: 'flex', alignItems: 'center', gap: 15 },
    botonCerrar: { backgroundColor: '#e74c3c', color: 'white', border: 'none', padding: '8px 15px', borderRadius: 5, cursor: 'pointer' },
    tabs: { display: 'flex', backgroundColor: 'white', borderBottom: '1px solid #ddd', padding: '0 20px' },
    tab: { padding: '12px 24px', fontSize: 14, border: 'none', backgroundColor: 'transparent', cursor: 'pointer', borderBottom: '3px solid transparent' },
    tabActivo: { borderBottomColor: '#3498db', color: '#3498db', fontWeight: 'bold' },
    main: { maxWidth: 1400, margin: '20px auto', padding: '0 20px' },
    card: { backgroundColor: 'white', borderRadius: 10, padding: 20, marginBottom: 20, boxShadow: '0 2px 5px rgba(0,0,0,0.1)' },
    cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap' },
    tablaContainer: { overflowX: 'auto' },
    tabla: { width: '100%', borderCollapse: 'collapse' },
    badgeAdmin: { backgroundColor: '#3498db', color: 'white', padding: '3px 8px', borderRadius: 12, fontSize: 12 },
    badgeCliente: { backgroundColor: '#27ae60', color: 'white', padding: '3px 8px', borderRadius: 12, fontSize: 12 },
    badgeActivo: { color: '#27ae60', fontWeight: 'bold' },
    badgeBloqueado: { color: '#e74c3c', fontWeight: 'bold' },
    badgeBajo: { color: '#e74c3c', fontWeight: 'bold' },
    badgeBueno: { color: '#27ae60', fontWeight: 'bold' },
    botonAgregar: { backgroundColor: '#27ae60', color: 'white', border: 'none', padding: '8px 15px', borderRadius: 5, cursor: 'pointer' },
    botonEditar: { backgroundColor: '#3498db', color: 'white', border: 'none', padding: '5px 10px', borderRadius: 3, cursor: 'pointer', marginRight: 5 },
    botonEliminar: { backgroundColor: '#e74c3c', color: 'white', border: 'none', padding: '5px 10px', borderRadius: 3, cursor: 'pointer' },
    botonBloquear: { backgroundColor: '#f39c12', color: 'white', border: 'none', padding: '5px 10px', borderRadius: 3, cursor: 'pointer', marginRight: 5 },
    botonDesbloquear: { backgroundColor: '#27ae60', color: 'white', border: 'none', padding: '5px 10px', borderRadius: 3, cursor: 'pointer', marginRight: 5 },
    reportesGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 20, marginBottom: 30 },
    reporteCard: { backgroundColor: '#f8f9fa', borderRadius: 10, padding: 20, textAlign: 'center', border: '1px solid #e9ecef' },
    reporteValor: { fontSize: 32, fontWeight: 'bold', color: '#2c3e50' },
    reporteLabel: { fontSize: 14, color: '#7f8c8d', marginTop: 8 },
    configSection: { padding: 20, backgroundColor: '#f8f9fa', borderRadius: 10 },
    mensajeExito: { backgroundColor: '#d4edda', color: '#155724', padding: 12, borderRadius: 5, marginBottom: 20 },
    mensajeError: { backgroundColor: '#f8d7da', color: '#721c24', padding: 12, borderRadius: 5, marginBottom: 20 },
    modal: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
    modalContent: { backgroundColor: 'white', borderRadius: 10, padding: 30, width: '90%', maxWidth: 500 },
    modalInput: { width: '100%', padding: 12, marginBottom: 15, border: '1px solid #ddd', borderRadius: 5 },
    modalButtons: { display: 'flex', gap: 10, marginTop: 10 },
    botonGuardar: { backgroundColor: '#27ae60', color: 'white', border: 'none', padding: '10px 20px', borderRadius: 5, cursor: 'pointer' },
    botonCancelar: { backgroundColor: '#95a5a6', color: 'white', border: 'none', padding: '10px 20px', borderRadius: 5, cursor: 'pointer' },
    cargando: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontSize: 20 }
};

export default AdminPanel;