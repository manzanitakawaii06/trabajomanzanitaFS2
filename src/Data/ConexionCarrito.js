const API_URL = 'http://localhost:8080/api/v1/carritos';

const getAuthHeaders = (includeJson = false) => {
    const token = localStorage.getItem('token');
    const headers = {};
    if (includeJson) headers['Content-Type'] = 'application/json';
    if (token) headers['Authorization'] = `Bearer ${token}`;
    return headers;
};

export const carritoApi = {
    // Obtener el carrito de un usuario
    async obtenerCarrito(usuarioId) {
        const response = await fetch(
            `${API_URL}/usuario/${usuarioId}`,
            {
                headers: getAuthHeaders(false)
            }
        );

        if (!response.ok) {
            throw new Error('No se pudo obtener el carrito');
        }

        return await response.json();
    },

    // Agregar un producto al carrito
    async agregarProducto(usuarioId, productoId, cantidad) {
        const response = await fetch(
            `${API_URL}/usuario/${usuarioId}/productos`,
            {
                method: 'POST',
                headers: getAuthHeaders(true),
                body: JSON.stringify({
                    productoId: Number(productoId),
                    cantidad: Number(cantidad)
                })
            }
        );

        if (!response.ok) {
            const error = await response.text();
            throw new Error(error || 'No se pudo agregar el producto');
        }

        return await response.json();
    },

    // Modificar cantidad
    async actualizarCantidad(usuarioId, productoId, cantidad) {
        const response = await fetch(
            `${API_URL}/usuario/${usuarioId}/productos/${productoId}`,
            {
                method: 'PUT',
                headers: getAuthHeaders(true),
                body: JSON.stringify({ cantidad: Number(cantidad) })
            }
        );

        if (!response.ok) {
            const error = await response.text();
            throw new Error(error || 'No se pudo actualizar la cantidad');
        }

        return await response.json();
    },

    // Eliminar un producto
    async eliminarProducto(usuarioId, productoId) {
        const response = await fetch(
            `${API_URL}/usuario/${usuarioId}/productos/${productoId}`,
            {
                method: 'DELETE',
                headers: getAuthHeaders(false)
            }
        );

        if (!response.ok && response.status !== 404) {
            throw new Error('No se pudo eliminar el producto');
        }
    },

    // Vaciar carrito
    async vaciarCarrito(usuarioId) {
        const response = await fetch(
            `${API_URL}/usuario/${usuarioId}`,
            {
                method: 'DELETE',
                headers: getAuthHeaders(false)
            }
        );

        if (!response.ok && response.status !== 404) {
            throw new Error('No se pudo vaciar el carrito');
        }
    }
};