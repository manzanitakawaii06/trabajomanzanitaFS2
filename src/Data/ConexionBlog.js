const API_URL = 'http://localhost:8080/api/v1/noticias';
const API_IMAGENES = 'http://localhost:8080/api/v1/archivos/imagen';

const getAuthHeaders = (includeJson = true) => {
  const token = localStorage.getItem('token');
  const headers = {};
  if (includeJson) headers['Content-Type'] = 'application/json';
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
};

// Convierte la respuesta de Spring Boot al formato que utiliza React.
const adaptarNoticia = (noticia) => {
  if (!noticia) return null;

  return {
    id: noticia.id,
    createdAt: noticia.createdAt,
    updatedAt: noticia.updatedAt,

    tarjeta: {
      titulo: noticia.titulo || '',
      slug: noticia.slug || '',
      resumen: noticia.resumen || '',
      imagenPortada: noticia.imagenPortada || '',
      categoria: noticia.categoria || 'Novedades',
      autor: noticia.autor || 'Equipo AnimeWord',
      destacado: Boolean(noticia.destacado)
    },

    articulo: {
      introduccion: noticia.articulo?.introduccion || '',
      secciones: noticia.articulo?.secciones || []
    }
  };
};

const leerRespuesta = async (response) => {
  const texto = await response.text();

  let resultado = null;

  if (texto) {
    try {
      resultado = JSON.parse(texto);
    } catch {
      resultado = texto;
    }
  }

  if (!response.ok) {
    const mensaje =
      typeof resultado === 'string'
        ? resultado
        : resultado?.message || 'Error en la solicitud al servidor';

    throw new Error(mensaje);
  }

  return resultado;
};

export const noticiaApi = {

  // Obtener todas las noticias.
  getNoticias: async () => {
    const response = await fetch(API_URL);
    const data = await leerRespuesta(response);

    return Array.isArray(data)
      ? data.map(adaptarNoticia)
      : [];
  },

  // Obtener una noticia por su slug.
  getNoticiaBySlug: async (slug) => {
    const response = await fetch(
      `${API_URL}/slug/${encodeURIComponent(slug)}`
    );

    if (response.status === 404) return null;

    const data = await leerRespuesta(response);

    return adaptarNoticia(data);
  },

  // Subir una imagen al servidor y devolver su URL.
  subirImagen: async (archivo) => {
    if (!archivo) {
      throw new Error('Debes seleccionar una imagen');
    }

    const formData = new FormData();
    formData.append('archivo', archivo);

    // No se define Content-Type: el navegador lo agrega solo con el boundary.
    const response = await fetch(API_IMAGENES, {
      method: 'POST',
      headers: getAuthHeaders(false),
      body: formData
    });

    const data = await leerRespuesta(response);

    if (!data?.url) {
      throw new Error('El servidor no devolvió la dirección de la imagen');
    }

    return data.url;
  },

  // Crear una noticia.
  createNoticia: async (payloadDTO) => {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: getAuthHeaders(true),
      body: JSON.stringify(payloadDTO)
    });

    const data = await leerRespuesta(response);

    return adaptarNoticia(data);
  },

  // Actualizar una noticia utilizando su ID.
  updateNoticia: async (id, payloadDTO) => {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(true),
      body: JSON.stringify(payloadDTO)
    });

    const data = await leerRespuesta(response);

    return adaptarNoticia(data);
  },

  // Eliminar una noticia utilizando su ID.
  deleteNoticia: async (id) => {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(false)
    });

    await leerRespuesta(response);

    return true;
  }
};