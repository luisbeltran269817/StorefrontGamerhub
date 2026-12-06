const BASE_URL = 'http://localhost:8080/api'

class OrdenService {
    //crea la orden con lo que hay en el carrito del cliente
    static async crear(direccionId, metodoPago, token) {
        if (!token) {
            throw new Error("Se debe tener una sesión activa para pagar")
        }

        const response = await fetch(`${BASE_URL}/ordenes`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ direccionId, metodoPago })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detalles?.[0] || data.error || "Ocurrio un error al crear la orden")
        }

        return data;
    }

    static async listarOrdenes(token, estado) {
        if (!token) {
            throw new Error("Inicie sesión para ver sus órdenes")
        }

        //primero se construye la url segun si viene el estado o no
        let url;
        if (estado) {
            url = `${BASE_URL}/ordenes?estado=${estado}`;
        } else {
            url = `${BASE_URL}/ordenes`;
        }

        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        })

        const data = await response.json()

        if (!response.ok) {
            throw new Error(data.error || "Ocurrio un error al crear la orden")
        }

        return data
    }
}

export default OrdenService;