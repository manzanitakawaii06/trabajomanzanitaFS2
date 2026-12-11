const API_URL = 'http://localhost:8080/api/v1/usuarios';

// Helper reutilizable para enviar el token JWT en peticiones protegidas
export function getAuthHeaders(includeJson = true) {
    const token = localStorage.getItem('token');
    const headers = {};

    if (includeJson) {
        headers['Content-Type'] = 'application/json';
    }
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
}

export const userApi = {

    // Obtener todos los usuarios (requiere rol administrador)
    async getUsers() {
        const response = await fetch(API_URL, {
            headers: getAuthHeaders(false)
        });

        if (!response.ok) {
            throw new Error('Error al obtener usuarios');
        }

        return await response.json();
    },

    // Obtener usuario por correo
    async getUserByEmail(email) {
        const response = await fetch(
            `${API_URL}/email/${encodeURIComponent(email)}`,
            {
                headers: getAuthHeaders(false)
            }
        );

        if (!response.ok) {
            throw new Error('No se encontró el usuario');
        }

        return await response.json();
    },

    // Crear usuario (registro público o desde admin)
    async createUser(userData) {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: getAuthHeaders(true),
            body: JSON.stringify({
                nombre: userData.nombre,
                apellido: userData.apellido || '',
                email: userData.email,
                password: userData.password || userData.paswword,
                rol: userData.rol || 'cliente'
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                typeof data === 'string'
                    ? data
                    : 'Error al crear usuario'
            );
        }

        return data;
    },

    // Actualizar usuario
    async updateUser(id, userData) {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: getAuthHeaders(true),
            body: JSON.stringify(userData)
        });

        if (!response.ok) {
            throw new Error('Error al actualizar usuario');
        }

        return await response.json();
    },

    // Eliminar usuario
    async deleteUser(id) {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders(false)
        });

        if (!response.ok) {
            throw new Error('Error al eliminar usuario');
        }

        return true;
    },

    // Iniciar sesión y guardar token JWT + refreshToken
    async login(email, password) {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        if (!response.ok) {
            throw new Error('Correo o contraseña incorrectos');
        }

        const data = await response.json();

        if (data.token) {
            localStorage.setItem('token', data.token);
        }
        if (data.refreshToken) {
            localStorage.setItem('refreshToken', data.refreshToken);
        }

        const usuario = data.usuario || data;
        localStorage.setItem('usuario', JSON.stringify(usuario));

        return usuario;
    },

    // Renovar el token JWT usando el refreshToken
    async refreshToken() {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) {
            throw new Error('No hay refresh token disponible');
        }

        const response = await fetch(`${API_URL}/refresh`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ refreshToken })
        });

        if (!response.ok) {
            this.logout();
            throw new Error('Sesión expirada, inicia sesión nuevamente');
        }

        const data = await response.json();
        if (data.token) {
            localStorage.setItem('token', data.token);
        }
        if (data.refreshToken) {
            localStorage.setItem('refreshToken', data.refreshToken);
        }

        return data;
    },

    // Cerrar sesión limpia
    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('usuario');
    }
};