import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { formatear } from '../components/TablaProductos'

// En producción se define VITE_API_URL (por ejemplo https://api.tutienda.cl)
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080'
const API_URL = `${API_BASE}/api/v1/ordenes`

function ResultadoPago({ onVaciarCarrito, usuarioLogueado }) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  // Webpay → backend → esta página: /resultado-pago?orden=AW-XXXXXXXX
  const codigo = searchParams.get('orden')

  const [orden, setOrden] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // Guardamos la función en una ref para no volver a consultar en cada render.
  const vaciarRef = useRef(onVaciarCarrito)
  vaciarRef.current = onVaciarCarrito
  const carritoVaciadoRef = useRef(false)

  useEffect(() => {
    const cargarOrden = async () => {
      if (!codigo) {
        setError('No pudimos confirmar el resultado de tu pago.')
        setCargando(false)
        return
      }

      try {
        // La API de órdenes exige el token de la sesión.
        const token = localStorage.getItem('token')

        const respuesta = await fetch(
          `${API_URL}/codigo/${encodeURIComponent(codigo)}`,
          { headers: token ? { Authorization: `Bearer ${token}` } : {} }
        )

        if (!respuesta.ok) {
          throw new Error('No se encontró la orden.')
        }

        const datos = await respuesta.json()
        setOrden(datos)

        // Pago aprobado: el backend ya vació el carrito de la cuenta;
        // aquí se limpia también el carrito guardado en el navegador.
        if (datos.estadoPago === 'aprobado' && !carritoVaciadoRef.current) {
          carritoVaciadoRef.current = true
          vaciarRef.current?.()
        }
      } catch (e) {
        console.error('Error al consultar la orden:', e)
        setError(e.message || 'Ocurrió un error al consultar la orden.')
      } finally {
        setCargando(false)
      }
    }

    cargarOrden()
  }, [codigo])

  const dato = (label, valor) => (
    <div className="mb-2">
      <div className="fw-semibold">{label}</div>
      <div>{valor || '—'}</div>
    </div>
  )

  const aprobado = orden?.estadoPago === 'aprobado'
  const rechazado = orden?.estadoPago === 'rechazado'
  const pendiente = orden?.estadoPago === 'pendiente'

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-lg-10">
          <div
            className="card text-dark shadow-lg border-secondary p-4"
            style={{ backgroundColor: '#fce4ec' }}
          >
            {cargando && (
              <div className="alert alert-info">
                <h2 className="mb-1">Confirmando tu pago...</h2>
                <p className="mb-0">No cierres esta página.</p>
              </div>
            )}

            {!cargando && error && (
              <div className="alert alert-danger">
                <h2 className="mb-1">No pudimos confirmar tu pago.</h2>
                <p className="mb-0">{error}</p>
                <p className="mt-2 mb-0">
                  Tu carrito sigue guardado. Revisa “Mis compras” antes de volver a intentarlo.
                </p>
              </div>
            )}

            {aprobado && (
              <div className="alert alert-success">
                <h2 className="mb-1">¡Pago aprobado!</h2>
                <p className="mb-0 fw-semibold">
                  N° de orden: {orden.codigoOrden}
                </p>
              </div>
            )}

            {rechazado && (
              <div className="alert alert-danger">
                <h2 className="mb-1">El pago no se realizó.</h2>
                <p className="mb-0">
                  Fue rechazado, anulado o se agotó el tiempo en Webpay. No se hizo ningún cobro.
                  Tu carrito sigue guardado.
                </p>
              </div>
            )}

            {pendiente && (
              <div className="alert alert-warning">
                <h2 className="mb-1">Tu pago está pendiente.</h2>
                <p className="mb-0">
                  Todavía no recibimos la confirmación de Webpay. Actualiza esta página en unos segundos.
                </p>
              </div>
            )}

            {(error || rechazado) && (
              <div className="mb-4 d-print-none">
                <button
                  className="btn btn-danger fw-bold px-4 py-2"
                  onClick={() => navigate('/carrito')}
                >
                  VOLVER AL CARRITO
                </button>
              </div>
            )}

            {orden && (
              <>
                <div className="row mt-2">
                  <div className="col-md-6">
                    {dato('Nombre', orden.nombreCliente)}
                    {dato('Apellidos', orden.apellidoCliente)}
                    {dato('Correo', orden.correoCliente)}
                    {dato('Estado del pago', orden.estadoPago)}
                    {dato(
                      'Sesión',
                      usuarioLogueado
                        ? `Logueado como: ${usuarioLogueado.nombre || ''} (${usuarioLogueado.email || ''})`
                        : 'No logueado'
                    )}
                  </div>

                  <div className="col-md-6">
                    <h5 className="fw-bold">Dirección de entrega de los productos</h5>
                    {dato('Calle', orden.calle)}
                    {dato('Departamento (opcional)', orden.departamento)}
                    {dato('Región', orden.region)}
                    {dato('Comuna', orden.comuna)}
                    {dato('Indicaciones', orden.indicaciones)}
                  </div>
                </div>

                <div className="table-responsive mt-3">
                  <table className="table table-bordered align-middle bg-white">
                    <thead className="table-light">
                      <tr>
                        <th>Producto</th>
                        <th className="text-center">Cantidad</th>
                        <th className="text-end">Precio unitario</th>
                        <th className="text-end">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(orden.detalles || []).map((d, i) => (
                        <tr key={d.id ?? i}>
                          <td className="fw-semibold">{d.nombreProducto}</td>
                          <td className="text-center">{d.cantidad}</td>
                          <td className="text-end">{formatear(d.precioUnitario)}</td>
                          <td className="text-end fw-bold">{formatear(d.subtotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <h3 className="fw-bold mt-3">
                  {aprobado ? 'Total pagado:' : 'Total a pagar:'} {formatear(orden.total)}
                </h3>
              </>
            )}

            <div className="d-flex gap-2 mt-3 d-print-none">
              {aprobado && (
                <button className="btn btn-dark fw-bold" onClick={() => window.print()}>
                  Imprimir boleta en PDF
                </button>
              )}

              {aprobado && (
                <Link to="/MisCompras" className="btn btn-outline-dark fw-bold">
                  Ver mis compras
                </Link>
              )}

              <button className="btn btn-primary fw-bold ms-auto" onClick={() => navigate('/')}>
                Volver al Inicio
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ResultadoPago