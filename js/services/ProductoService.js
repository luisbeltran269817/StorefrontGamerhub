const BASE_URL = 'http://localhost:8080/api'

class ProductoService {

    //consulta el detalle de una variante: GET /api/productos/{id}
    //el id que recibe es el varianteId (el mismo que regresa el catalogo)
    static async obtenerProducto(id) {
        const response = await fetch(`${BASE_URL}/productos/${id}`)

        const data = await response.json().catch(() => ({}))

        if (!response.ok) {
            throw new Error(
                data.detalles?.[0] ||
                data.mensaje ||
                data.error ||
                data.message ||
                'Ocurrió un error al cargar el producto'
            )
        }

        return data
    }
}

export default ProductoService
