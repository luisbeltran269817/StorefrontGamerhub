const BASE_URL = 'http://localhost:8080/api'

class OrdenService{
    //crea la orden con lo que hay en el carrito del cliente
    static async crear(direccionId, metodoPago, token){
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

        if(!response.ok){
            throw new Error(data.error || "Ocurrio un error al crear la orden")
        }

        return data;
    }
}

export default OrdenService;