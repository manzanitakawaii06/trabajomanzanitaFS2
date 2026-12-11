const API_URL = 'http://localhost:8080/api/v1/ordenes';

const getAuthHeaders = (includeJson = false) => {
  const token = localStorage.getItem('token');
  const headers = {};
  if (includeJson) headers['Content-Type'] = 'application/json';
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
};

export const documentoApi = {
  async listarDocumentos() {
    const response = await fetch(API_URL, {
      headers: getAuthHeaders(false)
    });

    if (!response.ok) {
      throw new Error('Error al obtener las órdenes');
    }

    return await response.json();
  },

  async obtenerDocumento(id) {
    const response = await fetch(`${API_URL}/${id}`, {
      headers: getAuthHeaders(false)
    });

    if (!response.ok) {
      throw new Error('No se pudo obtener la orden');
    }

    return await response.json();
  },

  async obtenerPorCodigo(codigo) {
    const response = await fetch(
      `${API_URL}/codigo/${encodeURIComponent(codigo)}`,
      {
        headers: getAuthHeaders(false)
      }
    );

    if (!response.ok) {
      throw new Error('No se pudo encontrar la orden');
    }

    return await response.json();
  },

  async actualizarEstado(id, estado) {
    const response = await fetch(`${API_URL}/${id}/estado`, {
      method: 'PUT',
      headers: getAuthHeaders(true),
      body: JSON.stringify({ estado })
    });

    if (!response.ok) {
      const mensaje = await response.text();
      throw new Error(mensaje || 'No se pudo actualizar el estado');
    }

    return await response.json();
  }
};