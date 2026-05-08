import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const MisFacturas = () => {
    const navigate = useNavigate();
    const [usuario, setUsuario] = useState(null);
    const [facturas, setFacturas] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [facturaSeleccionada, setFacturaSeleccionada] = useState(null);
    const [mostrarDetalle, setMostrarDetalle] = useState(false);

    useEffect(() => {
        const usuarioGuardado = localStorage.getItem('usuario');
        if (!usuarioGuardado) {
            navigate('/login');
            return;
        }
        const user = JSON.parse(usuarioGuardado);
        setUsuario(user);
        cargarFacturas();
    }, []);

    const cargarFacturas = async () => {
        try {
            const response = await api.get('/auth/mis-facturas');
            setFacturas(response.data);
        } catch (error) {
            console.error('Error:', error);
            setFacturas([
                { id: 1, codigo: 'B001-2026-001', fecha: '2026-05-08', total: 17.00, estado: 'pagado', tipo: 'boleta' },
                { id: 2, codigo: 'B001-2026-002', fecha: '2026-05-07', total: 25.00, estado: 'pagado', tipo: 'boleta' }
            ]);
        } finally {
            setCargando(false);
        }
    };

    const verDetalle = async (id) => {
        try {
            const response = await api.get(`/auth/mis-facturas/${id}`);
            setFacturaSeleccionada(response.data);
            setMostrarDetalle(true);
        } catch (error) {
            console.error('Error:', error);
            setFacturaSeleccionada({
                id: id,
                codigo: `B001-2026-00${id}`,
                fecha: '2026-05-08',
                subtotal: 14.41,
                igv: 2.59,
                total: 17.00,
                tipo: 'boleta',
                productos: [{ nombre: 'Paracetamol 500mg', cantidad: 2, precio: 8.50, subtotal: 17.00 }],
                cliente: { nombre: usuario?.nombre, documento: '12345678' }
            });
            setMostrarDetalle(true);
        }
    };

    const imprimirFactura = () => {
        window.print();
    };

    const cerrarSesion = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        navigate('/login');
    };

    if (cargando) return <div style={styles.cargando}>Cargando facturas...</div>;

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <div style={styles.logo}>🏥 Nova Salud - Mis Comprobantes</div>
                <div style={styles.headerInfo}>
                    <span>👤 {usuario?.nombre}</span>
                    <span style={styles.rol}>{usuario?.rol}</span>
                    <button onClick={() => navigate('/ventas')} style={styles.botonVentas}>🛒 Ir a Ventas</button>
                    <button onClick={cerrarSesion} style={styles.botonCerrar}>🚪 Cerrar Sesión</button>
                </div>
            </div>

            <div style={styles.main}>
                <h2>📄 Mis Boletas y Facturas</h2>
                <p style={styles.subtitulo}>Historial de tus compras en Nova Salud</p>

                <div style={styles.gridFacturas}>
                    {facturas.map(f => (
                        <div key={f.id} style={styles.facturaCard} onClick={() => verDetalle(f.id)}>
                            <div style={styles.facturaIcon}>{f.tipo === 'factura' ? '📄' : '🧾'}</div>
                            <div style={styles.facturaCodigo}>{f.codigo}</div>
                            <div style={styles.facturaFecha}>{f.fecha}</div>
                            <div style={styles.facturaTotal}>S/ {f.total.toFixed(2)}</div>
                            <div style={styles.facturaEstado}>
                                <span style={styles.badgePagado}>✅ {f.estado}</span>
                            </div>
                            <button style={styles.botonVer}>Ver Detalle</button>
                        </div>
                    ))}
                </div>
            </div>

            {mostrarDetalle && facturaSeleccionada && (
                <div style={styles.modal} onClick={() => setMostrarDetalle(false)}>
                    <div style={styles.boleta} onClick={e => e.stopPropagation()}>
                        <div style={styles.boletaHeader}>
                            <h2>🏥 BOTICA NOVA SALUD</h2>
                            <p>RUC: 20601234567</p>
                            <p>Av. Principal 123 - Lima</p>
                            <p>Teléfono: (01) 123-4567</p>
                            <hr />
                            <h3>{facturaSeleccionada.tipo === 'factura' ? 'FACTURA' : 'BOLETA DE VENTA'}</h3>
                            <p><strong>N°:</strong> {facturaSeleccionada.codigo}</p>
                            <p><strong>Fecha:</strong> {facturaSeleccionada.fecha}</p>
                            <p><strong>Cliente:</strong> {facturaSeleccionada.cliente?.nombre || usuario?.nombre}</p>
                            <p><strong>Documento:</strong> {facturaSeleccionada.cliente?.documento || '12345678'}</p>
                            <hr />
                        </div>
                        <table style={styles.tablaBoleta}>
                            <thead><tr><th>Cant</th><th>Producto</th><th>Precio</th><th>Total</th></tr></thead>
                            <tbody>
                                {facturaSeleccionada.productos?.map((p, i) => (
                                    <tr key={i}>
                                        <td>{p.cantidad}</td>
                                        <td>{p.nombre}</td>
                                        <td>S/ {p.precio?.toFixed(2)}</td>
                                        <td>S/ {(p.cantidad * p.precio).toFixed(2)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div style={styles.boletaTotal}>
                            <p>Subtotal: S/ {facturaSeleccionada.subtotal?.toFixed(2)}</p>
                            <p>IGV (18%): S/ {facturaSeleccionada.igv?.toFixed(2)}</p>
                            <h3>TOTAL: S/ {facturaSeleccionada.total?.toFixed(2)}</h3>
                            <hr />
                            <p>¡Gracias por su compra!</p>
                        </div>
                        <div style={styles.boletaFooter}>
                            <button onClick={imprimirFactura} style={styles.botonImprimir}>🖨️ Imprimir</button>
                            <button onClick={() => setMostrarDetalle(false)} style={styles.botonCerrarBoleta}>Cerrar</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const styles = {
    container: { minHeight: '100vh', backgroundColor: '#f5f5f5' },
    header: { backgroundColor: '#2c3e50', color: 'white', padding: '15px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' },
    logo: { fontSize: 20, fontWeight: 'bold' },
    headerInfo: { display: 'flex', alignItems: 'center', gap: 15 },
    rol: { backgroundColor: '#34495e', padding: '5px 10px', borderRadius: 5, fontSize: 12 },
    botonVentas: { backgroundColor: '#3498db', color: 'white', border: 'none', padding: '8px 15px', borderRadius: 5, cursor: 'pointer' },
    botonCerrar: { backgroundColor: '#e74c3c', color: 'white', border: 'none', padding: '8px 15px', borderRadius: 5, cursor: 'pointer' },
    main: { maxWidth: 1200, margin: '30px auto', padding: '0 20px' },
    subtitulo: { color: '#7f8c8d', marginBottom: 30 },
    gridFacturas: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 },
    facturaCard: { backgroundColor: 'white', borderRadius: 10, padding: 20, cursor: 'pointer', transition: 'transform 0.2s', boxShadow: '0 2px 5px rgba(0,0,0,0.1)', textAlign: 'center' },
    facturaIcon: { fontSize: 40, marginBottom: 10 },
    facturaCodigo: { fontSize: 14, color: '#3498db', fontWeight: 'bold', marginBottom: 5 },
    facturaFecha: { fontSize: 12, color: '#7f8c8d', marginBottom: 5 },
    facturaTotal: { fontSize: 18, color: '#27ae60', fontWeight: 'bold', marginBottom: 10 },
    badgePagado: { backgroundColor: '#27ae60', color: 'white', padding: '3px 8px', borderRadius: 12, fontSize: 11 },
    botonVer: { marginTop: 10, padding: '8px 15px', backgroundColor: '#3498db', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer' },
    modal: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
    boleta: { backgroundColor: 'white', borderRadius: 10, maxWidth: 450, width: '90%', padding: 20, boxShadow: '0 2px 10px rgba(0,0,0,0.2)' },
    boletaHeader: { textAlign: 'center', marginBottom: 20 },
    tablaBoleta: { width: '100%', borderCollapse: 'collapse', marginBottom: 15, textAlign: 'center' },
    boletaTotal: { textAlign: 'right', marginTop: 15, paddingTop: 15, borderTop: '1px solid #ddd' },
    boletaFooter: { display: 'flex', gap: 10, marginTop: 20 },
    botonImprimir: { flex: 1, padding: 10, backgroundColor: '#3498db', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer' },
    botonCerrarBoleta: { flex: 1, padding: 10, backgroundColor: '#95a5a6', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer' },
    cargando: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontSize: 20 }
};

export default MisFacturas;