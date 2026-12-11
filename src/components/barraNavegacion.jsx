import { NavLink, Link } from 'react-router-dom';

function Navbar({ carrito = [], usuario, onLogout }) {
    const rol = usuario?.rol?.toLowerCase();
    const tienePanel = rol === 'administrador' || rol === 'vendedor';

    return (
        <nav
            className="navbar navbar-expand-lg navbar-light"
            style={{ backgroundColor: '#fce4ec' }}
        >
            <div className="container-fluid">

                {/* LOGO */}
                <NavLink
                    className="navbar-brand d-flex align-items-center text-dark fw-bold"
                    to="/"
                >
                    <img
                        src="/img/logoPAGINA.jpg"
                        alt="Logo"
                        width="40"
                        height="40"
                        className="d-inline-block align-text-top me-2 rounded-circle"
                    />
                    AnimeWord
                </NavLink>

                {/* BOTÓN RESPONSIVE */}
                <button
                    className="navbar-toggler"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#navbarSupportedContent"
                    aria-controls="navbarSupportedContent"
                    aria-expanded="false"
                    aria-label="Toggle navigation"
                >
                    <span className="navbar-toggler-icon"></span>
                </button>

                <div
                    className="collapse navbar-collapse"
                    id="navbarSupportedContent"
                >
                    <ul className="navbar-nav me-auto mb-2 mb-lg-0">

                        {/* INICIO */}
                        <li className="nav-item">
                            <NavLink
                                className={({ isActive }) =>
                                    isActive
                                        ? 'nav-link active text-dark fw-bold'
                                        : 'nav-link text-dark'
                                }
                                to="/"
                            >
                                Index
                            </NavLink>
                        </li>

                        {/* NOSOTROS */}
                        <li className="nav-item">
                            <NavLink
                                className={({ isActive }) =>
                                    isActive
                                        ? 'nav-link active text-dark fw-bold'
                                        : 'nav-link text-dark'
                                }
                                to="/nosotros"
                            >
                                Nosotros
                            </NavLink>
                        </li>

                        {/* PRODUCTOS */}
                        <li className="nav-item">
                            <NavLink
                                className={({ isActive }) =>
                                    isActive
                                        ? 'nav-link active text-dark fw-bold'
                                        : 'nav-link text-dark'
                                }
                                to="/Ventas"
                            >
                                Productos
                            </NavLink>
                        </li>

                        {/* LOGIN (solo si no hay sesión) */}
                        {!usuario && (
                            <li className="nav-item">
                                <NavLink
                                    className={({ isActive }) =>
                                        isActive
                                            ? 'nav-link active text-dark fw-bold'
                                            : 'nav-link text-dark'
                                    }
                                    to="/Login"
                                >
                                    Login
                                </NavLink>
                            </li>
                        )}

                        {/* MIS COMPRAS */}
                        {usuario && (
                            <li className="nav-item">
                                <NavLink
                                    className={({ isActive }) =>
                                        isActive
                                            ? 'nav-link active text-dark fw-bold'
                                            : 'nav-link text-dark'
                                    }
                                    to="/MisCompras"
                                >
                                    Mis compras
                                </NavLink>
                            </li>
                        )}

                        {/* ACCESO AL PANEL PARA ADMIN O VENDEDOR */}
                        {tienePanel && (
                            <li className="nav-item">
                                <NavLink
                                    className={({ isActive }) =>
                                        isActive
                                            ? 'nav-link active text-dark fw-bold'
                                            : 'nav-link text-dark'
                                    }
                                    to="/admin"
                                >
                                    Panel Gestión
                                </NavLink>
                            </li>
                        )}

                        {/* CONTACTO */}
                        <li className="nav-item">
                            <NavLink
                                className={({ isActive }) =>
                                    isActive
                                        ? 'nav-link active text-dark fw-bold'
                                        : 'nav-link text-dark'
                                }
                                to="/Contacto"
                            >
                                Contactanos
                            </NavLink>
                        </li>

                        {/* BLOG */}
                        <li className="nav-item">
                            <NavLink
                                className={({ isActive }) =>
                                    isActive
                                        ? 'nav-link active text-dark fw-bold'
                                        : 'nav-link text-dark'
                                }
                                to="/Blog"
                            >
                                Blog
                            </NavLink>
                        </li>

                    </ul>

                    <div className="d-flex align-items-center gap-2">
                        {usuario && (
                            <>
                                <span className="small fw-semibold text-dark me-1">
                                    Hola, {usuario.nombre}
                                </span>
                                <button
                                    type="button"
                                    onClick={onLogout}
                                    className="btn btn-outline-dark btn-sm fw-bold"
                                >
                                    Salir
                                </button>
                            </>
                        )}

                        {/* CARRITO */}
                        <Link
                            to="/carrito"
                            className="btn fw-bold text-dark position-relative shadow-sm"
                            style={{ backgroundColor: '#bde0fe' }}
                        >
                            🛒 Ver Carrito

                            {carrito.length > 0 && (
                                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                                    {carrito.length}
                                </span>
                            )}
                        </Link>
                    </div>

                </div>
            </div>
        </nav>
    );
}

export default Navbar;