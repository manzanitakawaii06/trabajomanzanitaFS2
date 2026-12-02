import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import TablaProductos, { formatear } from '../components/TablaProductos'

// En producción se define VITE_API_URL (por ejemplo https://api.tutienda.cl)
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080'
const API_PAGOS = `${API_BASE}/api/pagos/webpay`

const REGIONES = {
  'Región Metropolitana de Santiago': ['Cerrillos', 'Santiago', 'Providencia', 'Las Condes', 'Ñuñoa', 'Maipú', 'La Florida', 'Puente Alto'],
  'Región de Valparaíso': ['Valparaíso', 'Viña del Mar', 'Quilpué', 'Villa Alemana'],
  'Región del Biobío': ['Concepción', 'Talcahuano', 'Los Ángeles', 'Chillán'],
}

// Webpay pide que el navegador viaje a su página con un POST y el token.
const irAWebpay = (url, token) => {
  const form = document.createElement('form')
  form.method = 'POST'
  form.action = url

  const input = document.createElement('input')
  input.type = 'hidden'
  input.name = 'token_ws'
  input.value = token

  form.appendChild(input)
  document.body.appendChild(form)
  form.submit()
}

function Carrito({ carrito = [], onEliminarDelCarro, usuarioLogueado }) {
  const navigate = useNavigate()

  const [cliente, setCliente] = useState({
    nombre: usuarioLogueado?.nombre || '',
    apellidos: usuarioLogueado?.apellido || usuarioLogueado?.apellidos || '',
    correo: usuarioLogueado?.email || usuarioLogueado?.correo || '',
    calle: '',
    departamento: '',
    region: 'Región Metropolitana de Santiago',
    comuna: 'Cerrillos',
    indicaciones: '',
  })

  const [errorForm, setErrorForm] = useState('')
  const [procesando, setProcesando] = useState(false)

  const totalPagar = carrito.reduce((total, p) => total + p.precio * p.cantidad, 0)

  const handleChange = (e) => {
    const { name, value } = e.target
    setCliente((prev) => {
      const nuevo = { ...prev, [name]: value }
      if (name === 'region') nuevo.comuna = REGIONES[value][0]
      return nuevo
    })
  }

  const handlePagar = async (e) => {
    e.preventDefault()
    setErrorForm('')

    // Para pagar hay que tener una sesión iniciada
    if (!usuarioLogueado) {
      navigate('/Login', { state: { desde: '/carrito' } })
      return
    }

    // Validación de stock
    const productoSinStock = carrito.find(p => (Number(p.stock) || 0) <= 0 || (Number(p.cantidad) > Number(p.stock)))
    if (productoSinStock) {
      setErrorForm(`❌ Error de inventario: El producto "${productoSinStock.nombre}" no tiene stock suficiente.`)
      return
    }

    // Validación básica de datos del cliente
    if (!cliente.nombre.trim() || !cliente.correo.trim() || !cliente.calle.trim()) {
      setErrorForm('Por favor completa los campos obligatorios del cliente y la dirección.')
      return
    }

    const usuarioId =
      usuarioLogueado?.id ??
      usuarioLogueado?.usuarioId ??
      usuarioLogueado?.userId

    if (!usuarioId) {
      setErrorForm('No se pudo identificar al usuario. Cierra sesión e inicia sesión nuevamente.')
      return
    }

    setProcesando(true)

    try {
      // 1. El backend crea la orden pendiente y pide el token a Webpay.
      const respuesta = await fetch(`${API_PAGOS}/usuario/${usuarioId}/crear`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombreCliente: cliente.nombre,
          apellidoCliente: cliente.apellidos,
          correoCliente: cliente.correo,
          calle: cliente.calle,
          departamento: cliente.departamento,
          region: cliente.region,
          comuna: cliente.comuna,
          indicaciones: cliente.indicaciones,
        }),
      })

      const texto = await respuesta.text()
      let datos = null

      try {
        datos = texto ? JSON.parse(texto) : null
      } catch {
        datos = null
      }

      if (!respuesta.ok) {
        throw new Error(
          typeof datos === 'string'
            ? datos
            : datos?.message || texto || 'No se pudo iniciar el pago.'
        )
      }

      if (!datos?.token || !datos?.url) {
        throw new Error('El servidor no devolvió los datos de pago.')
      }

      // 2. Se envía al cliente a la página de pago de Webpay.
      irAWebpay(datos.url, datos.token)

    } catch (error) {
      console.error('Error al iniciar el pago:', error)
      setErrorForm(error.message || 'No se pudo iniciar el pago.')
      setProcesando(false)
    }
  }

  const campo = (name, label, { requerido = false, placeholder = '', type = 'text' } = {}) => (
    <div className="mb-3">
      <label htmlFor={name} className="form-label fw-semibold">
        {label}
        {requerido && '*'}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        className="form-control"
        placeholder={placeholder}
        value={cliente[name]}
        onChange={handleChange}
      />
    </div>
  )

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-lg-10">
          <div className="card text-dark shadow-lg border-secondary p-4" style={{ backgroundColor: '#fce4ec' }}>
            <div className="d-flex justify-content-between align-items-center mb-4 border-bottom border-secondary pb-3">
              <div>
                <h1>🛒 Carrito de compra y Pago</h1>
                {carrito.length > 0 && <h4 className="fw-bold">Total a pagar: {formatear(totalPagar)}</h4>}
              </div>
              <Link to="/ventas" className="btn btn-sm fw-bold text-dark border border-dark" style={{ backgroundColor: '#bde0fe' }}>
                ← Volver a Productos
              </Link>
            </div>

            {errorForm && (
              <div className="alert alert-danger fw-bold my-3" role="alert">
                {errorForm}
              </div>
            )}

            {carrito.length === 0 ? (
              <div className="text-center py-5">
                <p>Tu carrito está vacío.</p>
                <Link to="/ventas" className="btn btn-dark fw-bold mt-2">
                  Ir a comprar productos
                </Link>
              </div>
            ) : (
              <>
                <p className="text-muted">
                  {usuarioLogueado
                    ? 'Revisa tus productos y completa la información de entrega. El pago se hace en Webpay.'
                    : 'Revisa tus productos. Para pagar necesitas iniciar sesión.'}
                </p>

                <TablaProductos items={carrito} onEliminar={onEliminarDelCarro} />

                {/* Invitado: debe iniciar sesión o registrarse para pagar */}
                {!usuarioLogueado ? (
                  <div className="card mt-4 p-4 border-secondary bg-white text-center">
                    <h3 className="fw-bold fs-4" style={{ color: '#5d4037' }}>
                      Inicia sesión para finalizar tu compra
                    </h3>

                    <p className="text-muted mb-4">
                      Tus productos quedarán guardados en el carrito cuando inicies sesión.
                    </p>

                    <div className="d-flex flex-wrap justify-content-center gap-2">
                      <Link
                        to="/Login"
                        state={{ desde: '/carrito' }}
                        className="btn btn-dark fw-bold px-4"
                      >
                        Iniciar sesión
                      </Link>

                      <Link
                        to="/Registro"
                        className="btn btn-outline-dark fw-bold px-4"
                      >
                        Crear una cuenta
                      </Link>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handlePagar} className="mt-4">
                    <h3 className="border-top border-secondary pt-4" style={{ color: '#5d4037' }}>Información del cliente</h3>
                    <div className="row">
                      <div className="col-md-4">{campo('nombre', 'Nombre', { requerido: true })}</div>
                      <div className="col-md-4">{campo('apellidos', 'Apellidos (opcional)')}</div>
                      <div className="col-md-4">{campo('correo', 'Correo', { requerido: true, type: 'email' })}</div>
                    </div>

                    <h3 className="mt-3" style={{ color: '#5d4037' }}>Dirección de entrega</h3>
                    <div className="row">
                      <div className="col-md-8">{campo('calle', 'Calle', { requerido: true })}</div>
                      <div className="col-md-4">{campo('departamento', 'Departamento (opcional)', { placeholder: 'Ej: 603' })}</div>
                    </div>

                    <div className="row">
                      <div className="col-md-6 mb-3">
                        <label htmlFor="region" className="form-label fw-semibold">Región*</label>
                        <select id="region" name="region" className="form-select" value={cliente.region} onChange={handleChange}>
                          {Object.keys(REGIONES).map((r) => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </select>
                      </div>
                      <div className="col-md-6 mb-3">
                        <label htmlFor="comuna" className="form-label fw-semibold">Comuna*</label>
                        <select id="comuna" name="comuna" className="form-select" value={cliente.comuna} onChange={handleChange}>
                          {REGIONES[cliente.region].map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="mb-4">
                      <label htmlFor="indicaciones" className="form-label fw-semibold">Indicaciones (opcional)</label>
                      <textarea
                        id="indicaciones"
                        name="indicaciones"
                        rows="3"
                        className="form-control"
                        value={cliente.indicaciones}
                        onChange={handleChange}
                      />
                    </div>

                    {/* El pago se hace en Webpay: aquí ya no se piden datos de tarjeta. */}
                    <div className="card mt-4 p-3 border-secondary bg-white">
                      <h3 className="fw-bold mb-2 fs-5" style={{ color: '#5d4037' }}>Medio de pago: Webpay Plus</h3>
                      <p className="mb-0 text-muted small">
                        Al presionar “Pagar ahora” te llevaremos a Webpay para pagar con tarjeta de
                        débito (Redcompra) o crédito. Tus datos de tarjeta se ingresan allá y nunca
                        pasan por AnimeWord.
                      </p>
                    </div>

                    <div className="text-end mt-4">
                      <button type="submit" className="btn btn-danger fw-bold px-5 py-2" disabled={procesando}>
                        {procesando ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" />
                            Redirigiendo a Webpay...
                          </>
                        ) : (
                          `Pagar ahora ${formatear(totalPagar)}`
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Carrito