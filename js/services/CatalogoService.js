const BASE_URL = 'http://localhost:8080/api'

class CatalogoService {

    static async obtenerCatalogo(plataforma = '', buscar = '', orden = 'novedades') {
        const params = new URLSearchParams()
        params.append('plataforma', plataforma)
        params.append('buscar', buscar)
        params.append('orden', orden)
        const response = await fetch(
            `${BASE_URL}/productos/catalogo?${params}`
        )
        const data = await response.json()
        if (!response.ok) {
            throw new Error(
                data.error ||
                data.message ||
                'Ocurrió un error al cargar el catálogo'
            )
        }

        return data
    }
}

export default CatalogoService