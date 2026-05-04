import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Ventas = () => {
    const navigate = useNavigate();
    const [usuario, setUsuario] = useState(null);
    const [productos, setProductos] = useState([]);
    const [carrito, setCarrito] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [mostrarCarrito, setMostrarCarrito] = useState(false);
    const [mensaje, setMensaje] = useState(null);
    const [metodoPago, setMetodoPago] = useState('efectivo');
    const [cliente, setCliente] = useState({ nombre: '', documento: '' });

    useEffect(() => {
        const usuarioGuardado = localStorage.getItem('usuario');
        if (!usuarioGuardado) {
            navigate('/login');
            return;
        }
        setUsuario(JSON.parse(usuarioGuardado));
        
        // Datos de ejemplo DIRECTOS (sin llamar al backend)
        const productosDemo = [
            { id: 1, codigo: 'MED001', nombre: 'Paracetamol 500mg', precio_venta: 8.50, stock: 100 },
            { id: 2, codigo: 'MED002', nombre: 'Ibuprofeno 400mg', precio_venta: 15.00, stock: 50 },
            { id: 3, codigo: 'MED003', nombre: 'Amoxicilina 500mg', precio_venta: 25.00, stock: 30 },
            { id: 4, codigo: 'VIT001', nombre: 'Vitamina C 1000mg', precio_venta: 35.00, stock: 75 },
            { id: 5, codigo: 'MED004', nombre: 'Omeprazol 20mg', precio_venta: 22.00, stock: 40 },
            { id: 6, codigo: 'CUI001', nombre: 'Jabón Antibacterial', precio_venta: 15.00, stock: 200 },
        ];
        setProductos(productosDemo);
    }, []);

    const productosFiltrados = busqueda.trim() === '' 
        ? productos 
        : productos.filter(p => 
            p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
            p.codigo.toLowerCase().includes(busqueda.toLowerCase())
          );

    const agregarAlCarrito = (producto) => {
        const existente = carrito.find(item => item.id === producto.id);
        if (existente) {
            if (existente.cantidad + 1 > producto.stock) {
                mostrarMensaje(`Stock insuficiente`, 'error');
                return;
            }
            setCarrito(carrito.map(item =>
                item.id === producto.id
                    ? { ...item, cantidad: item.cantidad + 1, subtotal: (item.cantidad + 1) * item.precio_venta }
                    : item
            ));
        } else {
            setCarrito([...carrito, {
                ...producto,
                cantidad: 1,
                subtotal: producto.precio_venta
            }]);
        }
        mostrarMensaje(`${producto.nombre} agregado`, 'exito');
    };

    const eliminarDelCarrito = (id) => {
        setCarrito(carrito.filter(item => item.id !== id));
        mostrarMensaje('Producto eliminado', 'exito');
    };

    const calcularTotal = () => carrito.reduce((sum, item) => sum + item.subtotal, 0);
    const calcularIGV = () => calcularTotal() * 0.18;
    const calcularTotalConIGV = () => calcularTotal() + calcularIGV();

    const mostrarMensaje = (texto, tipo) => {
        setMensaje({ texto, tipo });
        setTimeout(() => setMensaje(null), 2000);
    };

    const finalizarVenta = () => {
        if (carrito.length === 0) {
            mostrarMensaje('Carrito vacío', 'error');
            return;
        }
        mostrarMensaje(`¡Venta completada! Total: S/ ${calcularTotalConIGV().toFixed(2)}`, 'exito');
        setCarrito([]);
        setCliente({ nombre: '', documento: '' });
        setMostrarCarrito(false);
    };

    const cerrarSesion = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        navigate('/login');
    };

    if (!usuario) return <div style={styles.cargando}>Cargando...</div>;

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <div style={styles.logo}>🏥 Nova Salud - Punto de Venta</div>
                <div style={styles.usuarioInfo}>
                    <span>👤 {usuario.nombre}</span>
                    <span style={styles.rol}>{usuario.rol}</span>
                    <button onClick={cerrarSesion} style={styles.botonCerrar}>🚪 Cerrar Sesión</button>
                </div>
            </div>

            <div style={styles.main}>
                {/* Buscador */}
                <input
                    type="text"
                    placeholder="🔍 Buscar producto..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    style={styles.inputBusqueda}
                />

                {/* Productos */}
                <div style={styles.gridProductos}>
                    {productosFiltrados.map(producto => (
                        <div key={producto.id} style={styles.productoCard} onClick={() => agregarAlCarrito(producto)}>
                            <div style={styles.productoNombre}>{producto.nombre}</div>
                            <div style={styles.productoPrecio}>S/ {producto.precio_venta.toFixed(2)}</div>
                            <div style={styles.productoStock}>Stock: {producto.stock}</div>
                            <div style={styles.productoCodigo}>Código: {producto.codigo}</div>
                        </div>
                    ))}
                </div>

                {/* Carrito flotante */}
                <div style={styles.carritoFlotante}>
                    <button onClick={() => setMostrarCarrito(true)} style={styles.botonCarrito}>
                        🛒 Carrito ({carrito.reduce((s, i) => s + i.cantidad, 0)})
                    </button>
                </div>

                {/* Modal Carrito */}
                {mostrarCarrito && (
                    <div style={styles.modal} onClick={() => setMostrarCarrito(false)}>
                        <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
                            <h2>🛒 Carrito</h2>
                            {carrito.length === 0 ? <p>Carrito vacío</p> : (
                                <>
                                    <table style={styles.tabla}>
                                        <thead><tr><th>Producto</th><th>Cant</th><th>Precio</th><th>Subtotal</th><th></th></tr></thead>
                                        <tbody>
                                            {carrito.map(item => (
                                                <tr key={item.id}>
                                                    <td>{item.nombre}</td>
                                                    <td>{item.cantidad}</td>
                                                    <td>S/ {item.precio_venta.toFixed(2)}</td>
                                                    <td>S/ {item.subtotal.toFixed(2)}</td>
                                                    <td><button onClick={() => eliminarDelCarrito(item.id)} style={styles.botonEliminar}>❌</button></td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    <div style={styles.resumen}>
                                        <input type="text" placeholder="Cliente" value={cliente.nombre} onChange={e => setCliente({...cliente, nombre: e.target.value})} style={styles.inputCliente} />
                                        <input type="text" placeholder="Documento" value={cliente.documento} onChange={e => setCliente({...cliente, documento: e.target.value})} style={styles.inputCliente} />
                                        <select value={metodoPago} onChange={e => setMetodoPago(e.target.value)} style={styles.select}>
                                            <option value="efectivo">💵 Efectivo</option>
                                            <option value="tarjeta">💳 Tarjeta</option>
                                            <option value="yape">📱 Yape</option>
                                        </select>
                                        <p>Subtotal: S/ {calcularTotal().toFixed(2)}</p>
                                        <p>IGV: S/ {calcularIGV().toFixed(2)}</p>
                                        <h3>TOTAL: S/ {calcularTotalConIGV().toFixed(2)}</h3>
                                        <button onClick={finalizarVenta} style={styles.botonFinalizar}>✅ Finalizar</button>
                                    </div>
                                </>
                            )}
                            <button onClick={() => setMostrarCarrito(false)} style={styles.botonCerrarModal}>Cerrar</button>
                        </div>
                    </div>
                )}

                {mensaje && <div style={mensaje.tipo === 'exito' ? styles.mensajeExito : styles.mensajeError}>{mensaje.texto}</div>}
            </div>
        </div>
    );
};

const styles = {
    container: { minHeight: '100vh', backgroundColor: '#f5f5f5' },
    header: { backgroundColor: '#2c3e50', color: 'white', padding: '15px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' },
    logo: { fontSize: 20, fontWeight: 'bold' },
    usuarioInfo: { display: 'flex', alignItems: 'center', gap: 15 },
    rol: { backgroundColor: '#34495e', padding: '5px 10px', borderRadius: 5, fontSize: 12 },
    botonCerrar: { backgroundColor: '#e74c3c', color: 'white', border: 'none', padding: '8px 15px', borderRadius: 5, cursor: 'pointer' },
    main: { maxWidth: 1200, margin: '20px auto', padding: '0 20px' },
    inputBusqueda: { width: '100%', padding: 15, fontSize: 16, border: '2px solid #ddd', borderRadius: 5, marginBottom: 20 },
    gridProductos: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 20 },
    productoCard: { backgroundColor: 'white', borderRadius: 10, padding: 15, cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.1)', transition: 'transform 0.2s' },
    productoNombre: { fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
    productoPrecio: { fontSize: 20, color: '#27ae60', fontWeight: 'bold' },
    productoStock: { fontSize: 12, color: '#7f8c8d', marginTop: 10 },
    productoCodigo: { fontSize: 11, color: '#3498db', marginTop: 5 },
    carritoFlotante: { position: 'fixed', bottom: 20, right: 20, zIndex: 1000 },
    botonCarrito: { backgroundColor: '#3498db', color: 'white', border: 'none', borderRadius: 50, padding: '15px 25px', cursor: 'pointer', boxShadow: '0 2px 10px rgba(0,0,0,0.2)' },
    modal: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1001 },
    modalContent: { backgroundColor: 'white', borderRadius: 10, maxWidth: 600, width: '90%', maxHeight: '80vh', overflow: 'auto', padding: 20 },
    tabla: { width: '100%', borderCollapse: 'collapse' },
    botonEliminar: { backgroundColor: '#e74c3c', color: 'white', border: 'none', padding: '5px 10px', borderRadius: 3, cursor: 'pointer' },
    resumen: { marginTop: 20, padding: 15, backgroundColor: '#f8f9fa', borderRadius: 5 },
    inputCliente: { width: '100%', padding: 10, marginBottom: 10, border: '1px solid #ddd', borderRadius: 5 },
    select: { width: '100%', padding: 10, marginBottom: 10, border: '1px solid #ddd', borderRadius: 5 },
    botonFinalizar: { width: '100%', padding: 15, backgroundColor: '#27ae60', color: 'white', border: 'none', borderRadius: 5, fontSize: 16, cursor: 'pointer' },
    botonCerrarModal: { width: '100%', padding: 10, backgroundColor: '#95a5a6', color: 'white', border: 'none', borderRadius: 5, marginTop: 15, cursor: 'pointer' },
    mensajeExito: { position: 'fixed', top: 20, right: 20, backgroundColor: '#27ae60', color: 'white', padding: 10, borderRadius: 5, zIndex: 1002 },
    mensajeError: { position: 'fixed', top: 20, right: 20, backgroundColor: '#e74c3c', color: 'white', padding: 10, borderRadius: 5, zIndex: 1002 },
    cargando: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontSize: 20 }
};

export default Ventas;