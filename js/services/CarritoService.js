const BASE_URL = 'http://localhost:8080/api'

class CarritoService {
    // Consultar carrito
    static async obtenerCarrito(token) {
        const response = await fetch(`${BASE_URL}/carrito`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })

        const data = await response.json()

        if (!response.ok) {
            throw new Error(
                data.error ||
                data.message ||
                'Ocurrió un error al cargar el carrito'
            )
        }

        return data
    }

    // Agregar producto
    static async agregarProducto(varianteId, cantidad, token) {
        const response = await fetch(`${BASE_URL}/carrito/detalles`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                varianteId,
                cantidad
            })
        })

        const data = await response.json()

        if (!response.ok) {
            throw new Error(
                data.error ||
                data.message ||
                'Ocurrió un error al agregar el producto'
            )
        }

        return data
    }

    // Actualizar cantidad o eliminar producto
    static async actualizarCantidad(idDetalle, cantidad, token) {
    const response = await fetch(
        `${BASE_URL}/carrito/detalles/${idDetalle}`,
        {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ cantidad })
        }
    )

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {

        const mensaje =
            data.error ||
            data.message ||
            data.detalles?.[0] ||
            data.mensaje ||
            `Error al actualizar el carrito (${response.status})`

        throw new Error(mensaje)
    }

    return data
    }
}
export default CarritoService