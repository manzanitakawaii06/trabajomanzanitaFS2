import { useState, useEffect, useRef } from 'react';
import {
    Routes,
    Route,
    useLocation,
    useNavigate,
    Navigate
} from 'react-router-dom';

import './index.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

import MisCompras from './pages/MisCompras.jsx';
import Navbar from './components/barraNavegacion.jsx';
import Footer from './components/Footer.jsx';

import Index from './pages/Index.jsx';
import Nosotros from './pages/Nosotros';
import Ventas from './pages/Productos.jsx';
import Registro from './pages/Registro';
import Login from './pages/Login';
import Blog from './pages/Blog';
import ArticuloBlog from './pages/ArticuloBlog.jsx';
import Contacto from './pages/Contacto';
import Carrito from './pages/Carrito';
import ResultadoPago from './pages/ResultadoPago.jsx';
import DetalleProducto from './pages/DetalleProducto.jsx';

import GestionInventario from './pages/GestionInventario.jsx';
import NavbarAdmin from './components/NavbarAdmin.jsx';
import AdminHome from './pages/AdminHome';
import AdminUser from './pages/AdminUser';
import GestionNoticia from './pages/GestionNoticia.jsx';
import BoletasAdmind from './pages/BoletasAdmind.jsx';

import { carritoApi } from './Data/ConexionCarrito';
import { userApi } from './Data/ConexionUser';


// ---------------------------------------------------------------
// Carrito de invitado: se guarda en el navegador mientras no haya
// sesión iniciada. Al iniciar sesión se pasa al carrito de MySQL.
// ---------------------------------------------------------------

const CLAVE_INVITADO = 'carritoInvitado';

function leerCarritoInvitado() {
    try {
        const guardado = localStorage.getItem(CLAVE_INVITADO);
        const datos = guardado ? JSON.parse(guardado) : [];

        return Array.isArray(datos) ? datos : [];

    } catch (e) {
        console.error('Error al leer el carrito de invitado:', e);
        return [];
    }
}

function guardarCarritoInvitado(items) {
    try {
        localStorage.setItem(CLAVE_INVITADO, JSON.stringify(items));
    } catch (e) {
        console.error('Error al guardar el carrito de invitado:', e);
    }
}

// Convierte la respuesta del backend en los productos que usa la vista.
function carritoDesdeBackend(detalles) {
    return (Array.isArray(detalles) ? detalles : [])
        .filter(detalle => detalle && detalle.producto)
        .map(detalle => ({
            ...detalle.producto,
            cantidad: detalle.cantidad
        }));
}


function MainLayout({
    carrito,
    agregarAlCarro,
    eliminarDelCarro,
    vaciarCarrito,
    usuario,
    setUsuario
}) {
    const location = useLocation();
    const navigate = useNavigate();

    const tieneToken = Boolean(localStorage.getItem('token'));
    const rol = usuario?.rol?.toLowerCase();

    const isAdmin = tieneToken && rol === 'administrador';
    const isVendedor = tieneToken && rol === 'vendedor';
    const tieneAccesoPanel = isAdmin || isVendedor;
    const mostrarNavbarAdmin =
        tieneAccesoPanel && location.pathname.startsWith('/admin');

    const estatusGeneral = {
        backgroundColor: '#ffffff',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
    };

    const handleLogout = () => {
        userApi.logout();
        localStorage.removeItem('usuarioLogueado');
        setUsuario(null);
        navigate('/');
    };

    return (
        <div style={estatusGeneral}>

            <div className="d-print-none">
                {mostrarNavbarAdmin ? (
                    <NavbarAdmin
                        onLogout={handleLogout}
                        usuario={usuario}
                    />
                ) : (
                    <Navbar
                        carrito={carrito}
                        usuario={usuario}
                        onLogout={handleLogout}
                    />
                )}
            </div>

            <main className="container pt-4" style={{ flexGrow: 1 }}>
                <Routes>

                    {/* RUTAS DE ADMINISTRADOR Y VENDEDOR */}

                    <Route
                        path="/admin"
                        element={
                            tieneAccesoPanel
                                ? <AdminHome usuario={usuario} />
                                : <Navigate to="/Login" replace />
                        }
                    />

                    <Route
                        path="/admin/usuarios"
                        element={
                            isAdmin
                                ? <AdminUser />
                                : <Navigate to={isVendedor ? '/admin' : '/Login'} replace />
                        }
                    />

                    <Route
                        path="/admin/inventario"
                        element={
                            tieneAccesoPanel
                                ? <GestionInventario usuario={usuario} />
                                : <Navigate to="/Login" replace />
                        }
                    />

                    <Route
                        path="/admin/noticias"
                        element={
                            isAdmin
                                ? <GestionNoticia />
                                : <Navigate to={isVendedor ? '/admin' : '/Login'} replace />
                        }
                    />

                    <Route
                        path="/admin/boletas"
                        element={
                            tieneAccesoPanel
                                ? <BoletasAdmind usuario={usuario} />
                                : <Navigate to="/Login" replace />
                        }
                    />


                    {/* PRODUCTOS */}

                    <Route
                        path="/producto/:id"
                        element={
                            <DetalleProducto
                                onAgregarAlCarro={agregarAlCarro}
                            />
                        }
                    />

                    <Route
                        path="/"
                        element={
                            <Index onAgregarAlCarro={agregarAlCarro} />
                        }
                    />

                    <Route
                        path="/nosotros"
                        element={<Nosotros />}
                    />

                    <Route
                        path="/Ventas"
                        element={
                            <Ventas
                                onAgregarAlCarro={agregarAlCarro}
                                carrito={carrito}
                            />
                        }
                    />


                    {/* CARRITO */}

                    <Route
                        path="/carrito"
                        element={
                            <Carrito
                                carrito={carrito}
                                onEliminarDelCarro={eliminarDelCarro}
                                usuarioLogueado={usuario}
                            />
                        }
                    />


                    {/* HISTORIAL DE COMPRAS */}

                    <Route
                        path="/MisCompras"
                        element={
                            usuario && tieneToken
                                ? <MisCompras usuarioLogueado={usuario} />
                                : <Navigate to="/Login" replace />
                        }
                    />


                    {/* RESULTADO DEL PAGO (requiere sesión) */}

                    <Route
                        path="/resultado-pago"
                        element={
                            usuario && tieneToken
                                ? (
                                    <ResultadoPago
                                        onVaciarCarrito={vaciarCarrito}
                                        usuarioLogueado={usuario}
                                    />
                                )
                                : <Navigate to="/Login" replace />
                        }
                    />


                    {/* LOGIN Y REGISTRO */}

                    <Route
                        path="/Registro"
                        element={<Registro />}
                    />

                    <Route
                        path="/Login"
                        element={
                            <Login
                                onLogin={(datosUsuario) => {
                                    setUsuario(datosUsuario);

                                    localStorage.setItem(
                                        'usuarioLogueado',
                                        JSON.stringify(datosUsuario)
                                    );
                                }}
                            />
                        }
                    />


                    {/* BLOG Y CONTACTO */}

                    <Route
                        path="/Blog"
                        element={<Blog />}
                    />

                    <Route
                        path="/Blog/:id"
                        element={<ArticuloBlog />}
                    />

                    <Route
                        path="/Contacto"
                        element={<Contacto />}
                    />


                    {/* RUTA POR DEFECTO */}

                    <Route
                        path="*"
                        element={<Index />}
                    />

                </Routes>
            </main>

            <div className="d-print-none">
                <Footer />
            </div>

        </div>
    );
}


function App() {

    const [usuario, setUsuario] = useState(() => {
        try {
            const token = localStorage.getItem('token');
            const guardado = localStorage.getItem('usuarioLogueado');

            if (!token || !guardado) {
                return null;
            }

            return JSON.parse(guardado);

        } catch (e) {
            console.error('Error al leer localStorage:', e);
            return null;
        }
    });

    const usuarioId =
        usuario?.id ??
        usuario?.usuarioId ??
        usuario?.userId ??
        null;

    // Verificar y renovar el token JWT al recargar la página y periódicamente
    useEffect(() => {
        if (!usuarioId) return;

        const renovarSesion = async () => {
            try {
                const data = await userApi.refreshToken();
                if (data?.usuario) {
                    setUsuario(data.usuario);
                    localStorage.setItem(
                        'usuarioLogueado',
                        JSON.stringify(data.usuario)
                    );
                }
            } catch (error) {
                console.warn('Sesión JWT no válida o expirada:', error.message);
                userApi.logout();
                localStorage.removeItem('usuarioLogueado');
                setUsuario(null);
            }
        };

        renovarSesion();
        const intervalo = setInterval(renovarSesion, 45 * 60 * 1000);

        return () => clearInterval(intervalo);
    }, [usuarioId]);

    // Con sesión, el carrito se carga desde MySQL.
    // Sin sesión, se usa el carrito de invitado del navegador.
    const [carrito, setCarrito] = useState(() =>
        usuario ? [] : leerCarritoInvitado()
    );

    const sincronizadoRef = useRef(null);


    // AL INICIAR O CERRAR SESIÓN

    useEffect(() => {

        // Sin sesión: mostrar el carrito de invitado.
        if (!usuarioId) {
            sincronizadoRef.current = null;
            setCarrito(leerCarritoInvitado());
            return;
        }

        // Evitar sincronizar dos veces al mismo usuario.
        if (sincronizadoRef.current === usuarioId) {
            return;
        }

        sincronizadoRef.current = usuarioId;

        const sincronizar = async () => {

            // 1. Tomar lo que el invitado agregó antes de iniciar sesión.
            const productosInvitado = leerCarritoInvitado();

            if (productosInvitado.length > 0) {
                guardarCarritoInvitado([]);
            }

            // 2. Pasarlo al carrito del usuario en MySQL.
            for (const item of productosInvitado) {
                try {
                    await carritoApi.agregarProducto(
                        usuarioId,
                        item.id,
                        item.cantidad
                    );
                } catch (error) {
                    console.warn(
                        'No se pudo pasar un producto al carrito:',
                        item.nombre,
                        error.message
                    );
                }
            }

            // 3. Cargar el carrito real desde MySQL.
            try {
                const detalles = await carritoApi.obtenerCarrito(usuarioId);

                if (sincronizadoRef.current === usuarioId) {
                    setCarrito(carritoDesdeBackend(detalles));
                }

            } catch (error) {
                console.error('Error al cargar el carrito:', error);
            }
        };

        sincronizar();

    }, [usuarioId]);


    // AGREGAR PRODUCTOS AL CARRITO

    const agregarAlCarro = async (producto, cantidad = 1) => {

        const productoId = Number(producto?.id);
        const cantidadAgregar = Number(cantidad);

        if (!productoId || !(cantidadAgregar > 0)) {
            alert('No se pudo identificar el producto o su cantidad.');
            return false;
        }

        const stockDisponible = Number(producto.stock) || 0;

        const existente = carrito.find(
            item => Number(item.id) === productoId
        );

        const nuevaCantidad = (existente?.cantidad || 0) + cantidadAgregar;

        if (nuevaCantidad > stockDisponible) {
            alert(
                `No hay stock suficiente. Stock disponible: ${stockDisponible}`
            );
            return false;
        }

        try {

            // Con sesión, el producto se guarda también en MySQL.
            if (usuarioId) {
                await carritoApi.agregarProducto(
                    usuarioId,
                    productoId,
                    cantidadAgregar
                );
            }

            const nuevoCarrito = existente
                ? carrito.map(item =>
                    Number(item.id) === productoId
                        ? { ...item, cantidad: nuevaCantidad }
                        : item
                )
                : [...carrito, { ...producto, cantidad: cantidadAgregar }];

            setCarrito(nuevoCarrito);

            // Sin sesión, el carrito queda guardado en el navegador.
            if (!usuarioId) {
                guardarCarritoInvitado(nuevoCarrito);
            }

            alert('Producto agregado correctamente al carrito.');

            return true;

        } catch (error) {

            console.error('Error al agregar al carrito:', error);

            alert(error.message || 'No se pudo agregar el producto al carrito.');

            return false;
        }
    };


    // ELIMINAR PRODUCTOS DEL CARRITO

    const eliminarDelCarro = async (indexParaBorrar) => {

        const producto = carrito[indexParaBorrar];

        if (!producto) return;

        try {

            if (usuarioId) {
                await carritoApi.eliminarProducto(usuarioId, producto.id);
            }

            const nuevoCarrito = carrito.filter(
                (_, index) => index !== indexParaBorrar
            );

            setCarrito(nuevoCarrito);

            if (!usuarioId) {
                guardarCarritoInvitado(nuevoCarrito);
            }

        } catch (error) {

            console.error('Error al eliminar producto:', error);

            alert(error.message);
        }
    };


    // VACIAR CARRITO DESPUÉS DE UNA COMPRA EXITOSA

    const vaciarCarrito = () => {
        setCarrito([]);
        guardarCarritoInvitado([]);
    };


    return (
        <MainLayout
            carrito={carrito}
            agregarAlCarro={agregarAlCarro}
            eliminarDelCarro={eliminarDelCarro}
            vaciarCarrito={vaciarCarrito}
            usuario={usuario}
            setUsuario={setUsuario}
        />
    );
}

export default App;