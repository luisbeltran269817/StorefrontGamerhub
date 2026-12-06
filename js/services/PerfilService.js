const BASE_URL = 'http://localhost:8080/api'

class PerfilService {

    //consulta el perfil del cliente con sesion: GET /api/perfil
    static async obtenerPerfil(token) {
        if (!token) {
            throw new Error('Se debe tener una sesión activa para ver el perfil')
        }

        const response = await fetch(`${BASE_URL}/perfil`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })

        const data = await response.json().catch(() => ({}))

        if (!response.ok) {
            throw new Error(
                data.detalles?.[0] ||
                data.mensaje ||
                data.error ||
                data.message ||
                'Ocurrió un error al cargar el perfil'
            )
        }

        return data
    }
}

export default PerfilService
