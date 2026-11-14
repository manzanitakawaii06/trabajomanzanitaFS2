import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { noticiaApi } from '../Data/ConexionBlog'

const TAMANO_MAXIMO_IMAGEN = 5 * 1024 * 1024 // 5 MB

const FORM_INICIAL = {
  titulo: '',
  slug: '',
  resumen: '',
  imagenPortada: '',
  categoria: 'Novedades',
  autor: 'Equipo AnimeWord',
  destacado: false
}

// Cada bloque tiene un id propio para que React no mezcle los campos de archivo.
let contadorSecciones = 0

const crearSeccion = (tipo = 'parrafo', datos = {}) => ({
  id: ++contadorSecciones,
  tipo,
  contenido: '',
  caption: '',
  archivo: null,
  vista: '',
  claveInput: 0,
  ...datos
})

function generarSlug(texto) {
  return texto
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 -]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

// Devuelve un mensaje de error si el archivo no sirve, o null si está bien.
function validarArchivoImagen(archivo) {
  if (!archivo.type.startsWith('image/')) {
    return 'El archivo seleccionado no es una imagen.'
  }

  if (archivo.size > TAMANO_MAXIMO_IMAGEN) {
    return 'La imagen no puede pesar más de 5 MB.'
  }

  return null
}

function GestionNoticias() {
  const navigate = useNavigate()

  const [noticias, setNoticias] = useState([])
  const [seleccionada, setSeleccionada] = useState(null)
  const [loading, setLoading] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  const [tarjetaForm, setTarjetaForm] = useState({ ...FORM_INICIAL })
  const [introduccion, setIntroduccion] = useState('')
  const [secciones, setSecciones] = useState(() => [crearSeccion()])

  // Portada elegida desde el equipo (todavía no subida al servidor)
  const [archivoPortada, setArchivoPortada] = useState(null)
  const [vistaPortada, setVistaPortada] = useState('')
  const inputPortadaRef = useRef(null)

  // Vistas previas temporales creadas con URL.createObjectURL
  const vistasRef = useRef([])

  const crearVista = (archivo) => {
    const url = URL.createObjectURL(archivo)
    vistasRef.current.push(url)
    return url
  }

  const liberarVistas = () => {
    vistasRef.current.forEach((url) => URL.revokeObjectURL(url))
    vistasRef.current = []
  }

  useEffect(() => {
    const vistas = vistasRef

    return () => {
      vistas.current.forEach((url) => URL.revokeObjectURL(url))
      vistas.current = []
    }
  }, [])

  const cargarNoticias = async () => {
    try {
      setLoading(true)
      setError('')
      const datos = await noticiaApi.getNoticias()
      setNoticias(Array.isArray(datos) ? datos : [])
    } catch (err) {
      console.error('Error al cargar noticias:', err)
      setError(err.message || 'No fue posible cargar las noticias.')
      setNoticias([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    cargarNoticias()
  }, [])

  const cambiarTitulo = (e) => {
    const titulo = e.target.value
    setTarjetaForm((actual) => ({
      ...actual,
      titulo,
      slug: generarSlug(titulo)
    }))
  }

  const cambiarTarjeta = (campo, valor) => {
    setTarjetaForm((actual) => ({ ...actual, [campo]: valor }))
  }

  // ---------- Portada ----------

  const seleccionarPortada = (e) => {
    const archivo = e.target.files?.[0]

    if (!archivo) return

    const problema = validarArchivoImagen(archivo)

    if (problema) {
      alert(problema)
      e.target.value = ''
      return
    }

    setArchivoPortada(archivo)
    setVistaPortada(crearVista(archivo))
  }

  const quitarPortada = () => {
    setArchivoPortada(null)
    setVistaPortada('')
    cambiarTarjeta('imagenPortada', '')

    if (inputPortadaRef.current) {
      inputPortadaRef.current.value = ''
    }
  }

  // ---------- Bloques del artículo ----------

  const agregarSeccion = (tipo) => {
    setSecciones((actuales) => [...actuales, crearSeccion(tipo)])
  }

  const cambiarSeccion = (indice, campo, valor) => {
    setSecciones((actuales) =>
      actuales.map((seccion, i) =>
        i === indice ? { ...seccion, [campo]: valor } : seccion
      )
    )
  }

  const eliminarSeccion = (indice) => {
    if (secciones.length === 1) {
      alert('El artículo debe tener al menos una sección.')
      return
    }
    setSecciones((actuales) => actuales.filter((_, i) => i !== indice))
  }

  const seleccionarImagenSeccion = (indice, e) => {
    const archivo = e.target.files?.[0]

    if (!archivo) return

    const problema = validarArchivoImagen(archivo)

    if (problema) {
      alert(problema)
      e.target.value = ''
      return
    }

    const vista = crearVista(archivo)

    setSecciones((actuales) =>
      actuales.map((seccion, i) =>
        i === indice ? { ...seccion, archivo, vista } : seccion
      )
    )
  }

  const quitarImagenSeccion = (indice) => {
    setSecciones((actuales) =>
      actuales.map((seccion, i) =>
        i === indice
          ? {
              ...seccion,
              contenido: '',
              archivo: null,
              vista: '',
              claveInput: seccion.claveInput + 1
            }
          : seccion
      )
    )
  }

  // ---------- Selección y limpieza ----------

  const seleccionarNoticia = (noticia) => {
    liberarVistas()

    setSeleccionada(noticia)
    setTarjetaForm({
      titulo: noticia.tarjeta?.titulo || '',
      slug: noticia.tarjeta?.slug || '',
      resumen: noticia.tarjeta?.resumen || '',
      imagenPortada: noticia.tarjeta?.imagenPortada || '',
      categoria: noticia.tarjeta?.categoria || 'Novedades',
      autor: noticia.tarjeta?.autor || 'Equipo AnimeWord',
      destacado: Boolean(noticia.tarjeta?.destacado)
    })
    setIntroduccion(noticia.articulo?.introduccion || '')
    setSecciones(
      noticia.articulo?.secciones?.length
        ? noticia.articulo.secciones.map((seccion) =>
            crearSeccion(seccion.tipo || 'parrafo', {
              contenido: seccion.contenido || '',
              caption: seccion.caption || ''
            })
          )
        : [crearSeccion()]
    )

    setArchivoPortada(null)
    setVistaPortada('')

    if (inputPortadaRef.current) {
      inputPortadaRef.current.value = ''
    }

    setError('')
  }

  const limpiarFormulario = () => {
    liberarVistas()

    setSeleccionada(null)
    setTarjetaForm({ ...FORM_INICIAL })
    setIntroduccion('')
    setSecciones([crearSeccion()])

    setArchivoPortada(null)
    setVistaPortada('')

    if (inputPortadaRef.current) {
      inputPortadaRef.current.value = ''
    }

    setError('')
  }

  // ---------- Guardar y eliminar ----------

  const guardarNoticia = async (e) => {
    e.preventDefault()
    setError('')

    if (!tarjetaForm.titulo.trim() || !tarjetaForm.slug.trim()) {
      setError('El título de la noticia es obligatorio.')
      return
    }

    if (!archivoPortada && !tarjetaForm.imagenPortada.trim()) {
      setError('Selecciona una imagen de portada.')
      return
    }

    try {
      setGuardando(true)

      // 1. Subir la portada si se eligió una nueva
      let imagenPortada = tarjetaForm.imagenPortada

      if (archivoPortada) {
        imagenPortada = await noticiaApi.subirImagen(archivoPortada)
      }

      // 2. Subir las imágenes de los bloques que tengan un archivo nuevo
      const seccionesConImagen = await Promise.all(
        secciones.map(async (seccion) => {
          if (seccion.tipo === 'imagen' && seccion.archivo) {
            const url = await noticiaApi.subirImagen(seccion.archivo)
            return { ...seccion, contenido: url }
          }

          return seccion
        })
      )

      // 3. Armar los datos que espera Spring Boot
      const payloadDTO = {
        tarjeta: {
          ...tarjetaForm,
          imagenPortada,
          titulo: tarjetaForm.titulo.trim(),
          slug: tarjetaForm.slug.trim()
        },
        articulo: {
          introduccion,
          secciones: seccionesConImagen
            .filter((seccion) => seccion.contenido.trim() !== '')
            .map((seccion) => ({
              tipo: seccion.tipo.toLowerCase(),
              contenido: seccion.contenido,
              caption: seccion.caption
            }))
        }
      }

      if (seleccionada) {
        await noticiaApi.updateNoticia(seleccionada.id, payloadDTO)
        alert('¡Noticia actualizada con éxito!')
      } else {
        await noticiaApi.createNoticia(payloadDTO)
        alert('¡Noticia publicada con éxito!')
      }

      await cargarNoticias()
      limpiarFormulario()
    } catch (err) {
      console.error('Error al guardar la noticia:', err)
      setError(err.message || 'No se pudo guardar la noticia.')
    } finally {
      setGuardando(false)
    }
  }

  const eliminarNoticia = async () => {
    if (!seleccionada) return

    const confirmar = window.confirm(
      `¿Estás seguro de eliminar la noticia "${seleccionada.tarjeta?.titulo}"?`
    )
    if (!confirmar) return

    try {
      setGuardando(true)
      await noticiaApi.deleteNoticia(seleccionada.id)
      alert('¡Noticia eliminada correctamente!')
      await cargarNoticias()
      limpiarFormulario()
    } catch (err) {
      console.error('Error al eliminar noticia:', err)
      setError(err.message || 'No se pudo eliminar la noticia.')
    } finally {
      setGuardando(false)
    }
  }

  // Portada que se muestra en la vista previa del formulario
  const portadaMostrada = vistaPortada || tarjetaForm.imagenPortada

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <h2 className="fw-bold mb-0" style={{ color: '#5d4037' }}>
          Panel de Administración: Noticias & Blog
        </h2>
        <button
          type="button"
          onClick={() => navigate('/admin')}
          className="btn btn-outline-dark fw-bold shadow-sm"
          style={{ backgroundColor: '#fff', borderColor: '#5d4037', color: '#5d4037' }}
        >
          Volver al Admin Home
        </button>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <div className="row g-4">
        <div className="col-12 col-lg-5">
          <div className="card shadow-sm border-0">
            <div
              className="card-header text-white d-flex justify-content-between align-items-center"
              style={{ backgroundColor: '#5d4037' }}
            >
              <span className="fw-bold text-uppercase">
                Publicaciones ({noticias.length})
              </span>
              <button
                type="button"
                className="btn btn-sm btn-light text-dark fw-bold"
                onClick={limpiarFormulario}
              >
                + Nueva Noticia
              </button>
            </div>

            <div className="card-body p-0" style={{ maxHeight: '600px', overflowY: 'auto' }}>
              {loading ? (
                <div className="text-center py-4 text-muted">Cargando noticias...</div>
              ) : noticias.length === 0 ? (
                <div className="text-center py-4 text-muted">
                  No hay publicaciones registradas.
                </div>
              ) : (
                <div className="list-group list-group-flush">
                  {noticias.map((item) => {
                    const seleccionadaActual = seleccionada?.id === item.id
                    const imagen = item.tarjeta?.imagenPortada

                    return (
                      <button
                        type="button"
                        key={item.id}
                        onClick={() => seleccionarNoticia(item)}
                        className={`list-group-item list-group-item-action p-3 ${
                          seleccionadaActual
                            ? 'bg-light border-start border-4 border-danger'
                            : ''
                        }`}
                      >
                        <div className="d-flex align-items-center gap-3">
                          {imagen ? (
                            <img
                              src={imagen}
                              alt="Portada"
                              style={{
                                width: '60px',
                                height: '60px',
                                objectFit: 'cover',
                                borderRadius: '8px'
                              }}
                            />
                          ) : (
                            <div
                              className="bg-light border rounded d-flex align-items-center justify-content-center"
                              style={{ width: '60px', height: '60px' }}
                            >
                              Sin imagen
                            </div>
                          )}
                          <div className="text-start">
                            <span className="badge bg-secondary mb-1">
                              {item.tarjeta?.categoria || 'Blog'}
                            </span>
                            <h6
                              className="mb-0 fw-bold text-truncate"
                              style={{ maxWidth: '220px' }}
                            >
                              {item.tarjeta?.titulo || 'Sin título'}
                            </h6>
                            <small className="text-muted">
                              {item.tarjeta?.autor || 'Equipo AnimeWord'}
                            </small>
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-7">
          <div className="card shadow-sm border-0" style={{ backgroundColor: '#fce4ec' }}>
            <div
              className="card-header text-white fw-bold py-2 text-uppercase"
              style={{ backgroundColor: '#5d4037' }}
            >
              {seleccionada ? 'Editar Publicación' : 'Crear Nueva Publicación'}
            </div>

            <div className="card-body">
              <form onSubmit={guardarNoticia}>
                <h5 className="fw-bold mb-3" style={{ color: '#5d4037' }}>
                  1. Datos de la Tarjeta
                </h5>

                <div className="mb-3">
                  <label className="form-label small fw-bold">Título de la noticia</label>
                  <input
                    type="text"
                    value={tarjetaForm.titulo}
                    onChange={cambiarTitulo}
                    className="form-control border-secondary"
                    placeholder="Ej: La vitrina de Carlos..."
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-bold">Slug</label>
                  <input
                    type="text"
                    value={tarjetaForm.slug}
                    onChange={(e) => cambiarTarjeta('slug', generarSlug(e.target.value))}
                    className="form-control border-secondary"
                    required
                  />
                  <small className="text-muted">
                    Se genera automáticamente a partir del título.
                  </small>
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-bold">Categoría</label>
                    <select
                      value={tarjetaForm.categoria}
                      onChange={(e) => cambiarTarjeta('categoria', e.target.value)}
                      className="form-select border-secondary"
                    >
                      <option value="Novedades">Novedades</option>
                      <option value="Guías">Guías</option>
                      <option value="Comunidad">Comunidad</option>
                      <option value="Reseñas">Reseñas</option>
                      <option value="Coleccionismo">Coleccionismo</option>
                    </select>
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-bold">Autor</label>
                    <input
                      type="text"
                      value={tarjetaForm.autor}
                      onChange={(e) => cambiarTarjeta('autor', e.target.value)}
                      className="form-control border-secondary"
                      required
                    />
                  </div>
                </div>

                {/* Imagen de portada (se elige desde el equipo) */}
                <div className="mb-3">
                  <label className="form-label small fw-bold">Imagen de portada</label>

                  <input
                    ref={inputPortadaRef}
                    type="file"
                    accept="image/png, image/jpeg, image/gif, image/webp"
                    onChange={seleccionarPortada}
                    className="form-control border-secondary"
                  />

                  <small className="text-muted d-block mt-1">
                    Formatos: JPG, PNG, GIF o WEBP. Tamaño máximo: 5 MB.
                  </small>

                  {portadaMostrada && (
                    <div className="mt-2 d-flex align-items-center gap-3">
                      <img
                        src={portadaMostrada}
                        alt="Vista previa de portada"
                        className="rounded border"
                        style={{ maxWidth: '150px', maxHeight: '120px', objectFit: 'cover' }}
                        onError={(e) => { e.currentTarget.style.display = 'none' }}
                        onLoad={(e) => { e.currentTarget.style.display = 'block' }}
                      />

                      <div>
                        <div className="small text-muted mb-1">
                          {archivoPortada
                            ? `Imagen nueva: ${archivoPortada.name}`
                            : 'Portada actual'}
                        </div>

                        <button
                          type="button"
                          onClick={quitarPortada}
                          className="btn btn-sm btn-outline-danger fw-bold"
                        >
                          Quitar imagen
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-bold">Resumen corto</label>
                  <textarea
                    value={tarjetaForm.resumen}
                    onChange={(e) => cambiarTarjeta('resumen', e.target.value)}
                    className="form-control border-secondary"
                    rows="2"
                    placeholder="Breve vista previa para el listado..."
                    required
                  />
                </div>

                <div className="form-check form-switch mb-4">
                  <input
                    id="noticiaDestacada"
                    type="checkbox"
                    checked={tarjetaForm.destacado}
                    onChange={(e) => cambiarTarjeta('destacado', e.target.checked)}
                    className="form-check-input"
                  />
                  <label className="form-check-label fw-bold" htmlFor="noticiaDestacada">
                    Mostrar como noticia destacada
                  </label>
                </div>

                <hr className="my-4" />

                <h5 className="fw-bold mb-3" style={{ color: '#5d4037' }}>
                  2. Cuerpo del artículo
                </h5>

                <div className="mb-3">
                  <label className="form-label small fw-bold">Introducción</label>
                  <textarea
                    value={introduccion}
                    onChange={(e) => setIntroduccion(e.target.value)}
                    className="form-control border-secondary"
                    rows="3"
                    placeholder="Párrafo introductorio..."
                  />
                </div>

                <div className="mb-3">
                  <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
                    <label className="form-label small fw-bold mb-0">
                      Bloques de contenido
                    </label>
                    <div className="btn-group btn-group-sm">
                      <button type="button" className="btn btn-outline-dark" onClick={() => agregarSeccion('parrafo')}>
                        + Párrafo
                      </button>
                      <button type="button" className="btn btn-outline-dark" onClick={() => agregarSeccion('subtitulo')}>
                        + Subtítulo
                      </button>
                      <button type="button" className="btn btn-outline-dark" onClick={() => agregarSeccion('imagen')}>
                        + Imagen
                      </button>
                    </div>
                  </div>

                  {secciones.map((seccion, indice) => {
                    const imagenSeccion = seccion.vista || seccion.contenido

                    return (
                      <div key={seccion.id} className="card p-2 mb-2 border-secondary bg-white">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="badge bg-dark text-uppercase">
                            {seccion.tipo} #{indice + 1}
                          </span>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger py-0 px-2 fw-bold"
                            onClick={() => eliminarSeccion(indice)}
                          >
                            Eliminar
                          </button>
                        </div>

                        {seccion.tipo === 'imagen' ? (
                          <>
                            <label className="form-label small">Imagen del artículo</label>

                            <input
                              key={`${seccion.id}-${seccion.claveInput}`}
                              type="file"
                              accept="image/png, image/jpeg, image/gif, image/webp"
                              onChange={(e) => seleccionarImagenSeccion(indice, e)}
                              className="form-control form-control-sm border-secondary mb-2"
                            />

                            {imagenSeccion && (
                              <div className="mb-2">
                                <img
                                  src={imagenSeccion}
                                  alt={seccion.caption || 'Imagen del artículo'}
                                  className="img-fluid rounded mb-2 d-block"
                                  style={{ maxHeight: '180px', objectFit: 'contain' }}
                                />

                                <div className="small text-muted mb-1">
                                  {seccion.archivo
                                    ? `Imagen nueva: ${seccion.archivo.name}`
                                    : 'Imagen actual'}
                                </div>

                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger py-0 px-2 fw-bold"
                                  onClick={() => quitarImagenSeccion(indice)}
                                >
                                  Quitar imagen
                                </button>
                              </div>
                            )}

                            <input
                              type="text"
                              value={seccion.caption || ''}
                              onChange={(e) => cambiarSeccion(indice, 'caption', e.target.value)}
                              className="form-control form-control-sm border-secondary"
                              placeholder="Pie de foto opcional..."
                            />
                          </>
                        ) : (
                          <textarea
                            value={seccion.contenido}
                            onChange={(e) => cambiarSeccion(indice, 'contenido', e.target.value)}
                            className="form-control form-control-sm border-secondary"
                            rows={seccion.tipo === 'parrafo' ? 3 : 1}
                            placeholder={
                              seccion.tipo === 'parrafo'
                                ? 'Escribe el párrafo...'
                                : 'Escribe el subtítulo...'
                            }
                          />
                        )}
                      </div>
                    )
                  })}
                </div>

                <div className="d-grid gap-2 mt-4">
                  <button
                    type="submit"
                    disabled={guardando}
                    className="btn text-white fw-bold py-2"
                    style={{ backgroundColor: '#5d4037' }}
                  >
                    {guardando ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" />
                        Guardando...
                      </>
                    ) : seleccionada ? (
                      'Guardar cambios'
                    ) : (
                      'Publicar noticia'
                    )}
                  </button>

                  {seleccionada && (
                    <>
                      <button
                        type="button"
                        disabled={guardando}
                        className="btn btn-danger fw-bold py-2"
                        onClick={eliminarNoticia}
                      >
                        Eliminar publicación
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm"
                        onClick={limpiarFormulario}
                      >
                        Cancelar selección
                      </button>
                    </>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default GestionNoticias