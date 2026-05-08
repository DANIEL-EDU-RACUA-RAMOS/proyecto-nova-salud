import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const Ventas = () => {
    const navigate = useNavigate();
    const [usuario, setUsuario] = useState(null);
    const [productos, setProductos] = useState([]);
    const [productosFiltrados, setProductosFiltrados] = useState([]);
    const [carrito, setCarrito] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [cliente, setCliente] = useState({ nombre: '', documento: '' });
    const [metodoPago, setMetodoPago] = useState('efectivo');
    const [mostrarCarrito, setMostrarCarrito] = useState(false);
    const [mostrarBoleta, setMostrarBoleta] = useState(false);
    const [ventaActual, setVentaActual] = useState(null);
    const [mensaje, setMensaje] = useState(null);
    const [cargando, setCargando] = useState(false);

    useEffect(() => {
        const usuarioGuardado = localStorage.getItem('usuario');
        if (!usuarioGuardado) {
            navigate('/login');
            return;
        }
        setUsuario(JSON.parse(usuarioGuardado));
        cargarProductos();
    }, []);

    useEffect(() => {
        if (busqueda.trim() === '') {
            setProductosFiltrados(productos);
        } else {
            const filtrados = productos.filter(producto =>
                producto.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
                (producto.codigo && producto.codigo.toLowerCase().includes(busqueda.toLowerCase()))
            );
            setProductosFiltrados(filtrados);
        }
    }, [busqueda, productos]);

    const cargarProductos = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }
            const response = await api.get('/auth/productos');
            setProductos(response.data);
            setProductosFiltrados(response.data);
        } catch (error) {
            console.error('Error al cargar productos:', error);
            const productosDemo = [
                { id: 1, codigo: 'MED001', nombre: 'Paracetamol 500mg', precio_venta: 8.50, stock: 100 },
                { id: 2, codigo: 'MED002', nombre: 'Ibuprofeno 400mg', precio_venta: 15.00, stock: 50 },
                { id: 3, codigo: 'MED003', nombre: 'Amoxicilina 500mg', precio_venta: 25.00, stock: 30 }
            ];
            setProductos(productosDemo);
            setProductosFiltrados(productosDemo);
        }
    };

    const agregarAlCarrito = (producto) => {
        const existente = carrito.find(item => item.id === producto.id);
        if (existente) {
            if (existente.cantidad + 1 > producto.stock) {
                mostrarMensaje(`Stock insuficiente. Solo quedan ${producto.stock} unidades`, 'error');
                return;
            }
            setCarrito(carrito.map(item =>
                item.id === producto.id
                    ? { ...item, cantidad: item.cantidad + 1, subtotal: (item.cantidad + 1) * item.precio_venta }
                    : item
            ));
        } else {
            if (producto.stock < 1) {
                mostrarMensaje('Producto sin stock', 'error');
                return;
            }
            setCarrito([...carrito, {
                ...producto,
                cantidad: 1,
                subtotal: producto.precio_venta
            }]);
        }
        mostrarMensaje(`${producto.nombre} agregado al carrito`, 'exito');
    };

    const eliminarDelCarrito = (id) => {
        setCarrito(carrito.filter(item => item.id !== id));
        mostrarMensaje('Producto eliminado del carrito', 'exito');
    };

    const actualizarCantidad = (id, nuevaCantidad) => {
        const producto = productos.find(p => p.id === id);
        if (nuevaCantidad < 1) {
            eliminarDelCarrito(id);
            return;
        }
        if (nuevaCantidad > producto.stock) {
            mostrarMensaje(`Stock insuficiente. Solo quedan ${producto.stock} unidades`, 'error');
            return;
        }
        setCarrito(carrito.map(item =>
            item.id === id
                ? { ...item, cantidad: nuevaCantidad, subtotal: nuevaCantidad * item.precio_venta }
                : item
        ));
    };

    const calcularTotal = () => carrito.reduce((total, item) => total + item.subtotal, 0);
    const calcularIGV = () => calcularTotal() * 0.18;
    const calcularTotalConIGV = () => calcularTotal() + calcularIGV();

    const mostrarMensaje = (texto, tipo) => {
        setMensaje({ texto, tipo });
        setTimeout(() => setMensaje(null), 3000);
    };

    const finalizarVenta = async () => {
        if (carrito.length === 0) {
            mostrarMensaje('El carrito está vacío', 'error');
            return;
        }
        setCargando(true);
        try {
            const ventaData = {
                cliente_nombre: cliente.nombre || 'Cliente General',
                cliente_documento: cliente.documento || '99999999',
                metodo_pago: metodoPago,
                productos: carrito.map(item => ({
                    producto_id: item.id,
                    cantidad: item.cantidad,
                    precio_unitario: item.precio_venta
                })),
                total: calcularTotalConIGV(),
                subtotal: calcularTotal(),
                igv: calcularIGV()
            };
            const response = await api.post('/auth/ventas', ventaData);
            const venta = {
                codigo: response.data.codigo_venta,
                fecha: new Date(),
                cliente: { nombre: cliente.nombre || 'Cliente General', documento: cliente.documento || '99999999' },
                productos: [...carrito],
                subtotal: calcularTotal(),
                igv: calcularIGV(),
                total: calcularTotalConIGV(),
                metodo_pago: metodoPago
            };
            setVentaActual(venta);
            setMostrarBoleta(true);
            setCarrito([]);
            setCliente({ nombre: '', documento: '' });
            setMostrarCarrito(false);
            cargarProductos();
        } catch (error) {
            const ventaDemo = {
                codigo: `DEMO-${Date.now()}`,
                fecha: new Date(),
                cliente: { nombre: cliente.nombre || 'Cliente General', documento: cliente.documento || '99999999' },
                productos: [...carrito],
                subtotal: calcularTotal(),
                igv: calcularIGV(),
                total: calcularTotalConIGV(),
                metodo_pago: metodoPago
            };
            setVentaActual(ventaDemo);
            setMostrarBoleta(true);
            setCarrito([]);
            setCliente({ nombre: '', documento: '' });
            setMostrarCarrito(false);
        } finally {
            setCargando(false);
        }
    };

    const imprimirBoleta = () => {
        window.print();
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
                    <button onClick={() => navigate('/mis-facturas')} style={styles.botonFacturas}>📄 Mis Facturas</button>
                    <button onClick={cerrarSesion} style={styles.botonCerrar}>🚪 Cerrar Sesión</button>
                </div>
            </div>

            <div style={styles.main}>
                <input type="text" placeholder="🔍 Buscar producto..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} style={styles.inputBusqueda} />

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

                {mensaje && <div style={mensaje.tipo === 'exito' ? styles.mensajeExito : styles.mensajeError}>{mensaje.texto}</div>}

                <div style={styles.carritoFlotante}>
                    <button onClick={() => setMostrarCarrito(true)} style={styles.botonCarrito}>🛒 Carrito ({carrito.reduce((s, i) => s + i.cantidad, 0)})</button>
                </div>

                {mostrarCarrito && (
                    <div style={styles.modal} onClick={() => setMostrarCarrito(false)}>
                        <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
                            <h2>🛒 Carrito de Compras</h2>
                            {carrito.length === 0 ? <p>Carrito vacío</p> : (
                                <>
                                    <table style={styles.tablaCarrito}>
                                        <thead>
                                            <tr><th>Producto</th><th>Cant</th><th>Precio</th><th>Subtotal</th><th></th></tr>
                                        </thead>
                                        <tbody>
                                            {carrito.map(item => (
                                                <tr key={item.id}>
                                                    <td>{item.nombre}</td>
                                                    <td><input type="number" min="1" value={item.cantidad} onChange={(e) => actualizarCantidad(item.id, parseInt(e.target.value))} style={{ width: 60 }} /></td>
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
                                        <button onClick={finalizarVenta} disabled={cargando} style={styles.botonFinalizar}>{cargando ? 'Procesando...' : '✅ Finalizar Venta'}</button>
                                    </div>
                                </>
                            )}
                            <button onClick={() => setMostrarCarrito(false)} style={styles.botonCerrarModal}>Cerrar</button>
                        </div>
                    </div>
                )}

                {mostrarBoleta && ventaActual && (
                    <div style={styles.modal}>
                        <div style={styles.boleta}>
                            <div style={styles.boletaHeader}>
                                <h2>🏥 BOTICA NOVA SALUD</h2>
                                <p>RUC: 20601234567</p>
                                <p>Av. Principal 123 - Lima</p>
                                <p>Teléfono: (01) 123-4567</p>
                                <hr />
                                <h3>{ventaActual.cliente.documento?.length === 11 ? 'FACTURA' : 'BOLETA DE VENTA'}</h3>
                                <p><strong>N°:</strong> {ventaActual.codigo}</p>
                                <p><strong>Fecha:</strong> {new Date(ventaActual.fecha).toLocaleString()}</p>
                                <p><strong>Cliente:</strong> {ventaActual.cliente.nombre}</p>
                                <p><strong>Documento:</strong> {ventaActual.cliente.documento}</p>
                                <hr />
                            </div>
                            <table style={styles.tablaBoleta}>
                                <thead>
                                    <tr><th>Cant</th><th>Producto</th><th>Precio</th><th>Total</th></tr>
                                </thead>
                                <tbody>
                                    {ventaActual.productos.map((p, i) => (
                                        <tr key={i}>
                                            <td>{p.cantidad}</td>
                                            <td>{p.nombre}</td>
                                            <td>S/ {p.precio_venta?.toFixed(2)}</td>
                                            <td>S/ {(p.cantidad * p.precio_venta).toFixed(2)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <div style={styles.boletaTotal}>
                                <p>Subtotal: S/ {ventaActual.subtotal.toFixed(2)}</p>
                                <p>IGV (18%): S/ {ventaActual.igv.toFixed(2)}</p>
                                <h3>TOTAL: S/ {ventaActual.total.toFixed(2)}</h3>
                                <hr />
                                <p>¡Gracias por su compra!</p>
                            </div>
                            <div style={styles.boletaFooter}>
                                <button onClick={imprimirBoleta} style={styles.botonImprimir}>🖨️ Imprimir</button>
                                <button onClick={() => { setMostrarBoleta(false); setVentaActual(null); }} style={styles.botonCerrarBoleta}>Cerrar</button>
                            </div>
                        </div>
                    </div>
                )}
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
    botonFacturas: { backgroundColor: '#27ae60', color: 'white', border: 'none', padding: '8px 15px', borderRadius: 5, cursor: 'pointer', marginRight: 10 },
    botonCerrar: { backgroundColor: '#e74c3c', color: 'white', border: 'none', padding: '8px 15px', borderRadius: 5, cursor: 'pointer' },
    main: { maxWidth: 1400, margin: '20px auto', padding: '0 20px' },
    inputBusqueda: { width: '100%', padding: 15, fontSize: 16, border: '2px solid #ddd', borderRadius: 5, marginBottom: 20 },
    gridProductos: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 20, marginBottom: 30 },
    productoCard: { backgroundColor: 'white', borderRadius: 10, padding: 15, cursor: 'pointer', transition: 'transform 0.2s', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' },
    productoNombre: { fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
    productoPrecio: { fontSize: 20, color: '#27ae60', fontWeight: 'bold' },
    productoStock: { fontSize: 12, color: '#7f8c8d', marginTop: 10 },
    productoCodigo: { fontSize: 11, color: '#3498db', marginTop: 5 },
    carritoFlotante: { position: 'fixed', bottom: 20, right: 20, zIndex: 1000 },
    botonCarrito: { backgroundColor: '#3498db', color: 'white', border: 'none', borderRadius: 50, padding: '15px 25px', cursor: 'pointer', boxShadow: '0 2px 10px rgba(0,0,0,0.2)' },
    modal: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1001 },
    modalContent: { backgroundColor: 'white', borderRadius: 10, maxWidth: 700, width: '90%', maxHeight: '80vh', overflow: 'auto', padding: 20 },
    tablaCarrito: { width: '100%', borderCollapse: 'collapse' },
    botonEliminar: { backgroundColor: '#e74c3c', color: 'white', border: 'none', padding: '5px 10px', borderRadius: 3, cursor: 'pointer' },
    resumen: { marginTop: 20, padding: 15, backgroundColor: '#f8f9fa', borderRadius: 5 },
    inputCliente: { width: '100%', padding: 10, marginBottom: 10, border: '1px solid #ddd', borderRadius: 5 },
    select: { width: '100%', padding: 10, marginBottom: 10, border: '1px solid #ddd', borderRadius: 5 },
    botonFinalizar: { width: '100%', padding: 15, backgroundColor: '#27ae60', color: 'white', border: 'none', borderRadius: 5, fontSize: 16, cursor: 'pointer' },
    botonCerrarModal: { width: '100%', padding: 10, backgroundColor: '#95a5a6', color: 'white', border: 'none', borderRadius: 5, marginTop: 15, cursor: 'pointer' },
    mensajeExito: { position: 'fixed', top: 20, right: 20, backgroundColor: '#27ae60', color: 'white', padding: 15, borderRadius: 5, zIndex: 1002 },
    mensajeError: { position: 'fixed', top: 20, right: 20, backgroundColor: '#e74c3c', color: 'white', padding: 15, borderRadius: 5, zIndex: 1002 },
    cargando: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontSize: 20 },
    boleta: { backgroundColor: 'white', borderRadius: 10, maxWidth: 400, width: '90%', padding: 20, boxShadow: '0 2px 10px rgba(0,0,0,0.2)' },
    boletaHeader: { textAlign: 'center', marginBottom: 20 },
    tablaBoleta: { width: '100%', borderCollapse: 'collapse', marginBottom: 15, textAlign: 'center' },
    boletaTotal: { textAlign: 'right', marginTop: 15, paddingTop: 15, borderTop: '1px solid #ddd' },
    boletaFooter: { display: 'flex', gap: 10, marginTop: 20 },
    botonImprimir: { flex: 1, padding: 10, backgroundColor: '#3498db', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer' },
    botonCerrarBoleta: { flex: 1, padding: 10, backgroundColor: '#95a5a6', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer' }
};

export default Ventas;