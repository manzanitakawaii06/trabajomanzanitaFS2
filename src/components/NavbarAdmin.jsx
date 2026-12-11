import { Link, useLocation } from 'react-router-dom'

function NavbarAdmin({ onLogout, usuario }) {
  const location = useLocation()
  const esAdmin = usuario?.rol?.toLowerCase() === 'administrador'

  return (
    <nav className="navbar navbar-expand-lg navbar-light px-4 shadow-sm w-100" style={{ backgroundColor: '#fce4ec' }}>
      <div className="container-fluid">
        <span className="navbar-brand text-uppercase fw-bold text-dark">
          {esAdmin ? 'Admin Panel' : 'Panel Vendedor'}
        </span>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#adminNavbarNav"
          aria-controls="adminNavbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="adminNavbarNav">
          <ul className="navbar-nav ms-auto mb-2 mb-lg-0 align-items-lg-center">
            <li className="nav-item">
              <Link
                to="/admin"
                className={`nav-link fw-bold ${location.pathname === '/admin' ? 'text-dark text-decoration-underline' : 'text-secondary'}`}
              >
                HOME
              </Link>
            </li>

            {esAdmin && (
              <li className="nav-item">
                <Link
                  to="/admin/usuarios"
                  className={`nav-link fw-bold ${location.pathname === '/admin/usuarios' ? 'text-dark text-decoration-underline' : 'text-secondary'}`}
                >
                  USUARIOS
                </Link>
              </li>
            )}

            <li className="nav-item">
              <Link
                to="/admin/inventario"
                className={`nav-link fw-bold ${location.pathname === '/admin/inventario' ? 'text-dark text-decoration-underline' : 'text-secondary'}`}
              >
                Inventario
              </Link>
            </li>

            {esAdmin && (
              <li className="nav-item">
                <Link
                  to="/admin/noticias"
                  className={`nav-link fw-bold ${location.pathname === '/admin/noticias' ? 'text-dark text-decoration-underline' : 'text-secondary'}`}
                >
                  Blog
                </Link>
              </li>
            )}

            <li className="nav-item">
              <Link
                to="/admin/boletas"
                className={`nav-link fw-bold ${location.pathname === '/admin/boletas' ? 'text-dark text-decoration-underline' : 'text-secondary'}`}
              >
                Boletas
              </Link>
            </li>

            <li className="nav-item ms-lg-3 mt-2 mt-lg-0">
              <button
                onClick={onLogout}
                className="btn btn-dark btn-sm fw-bold border-0"
              >
                CERRAR SESIÓN
              </button>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  )
}

export default NavbarAdmin