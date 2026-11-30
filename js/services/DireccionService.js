const BASE_URL = 'http://localhost:8080/api'

class DireccionService{
    static async registrarDireccion(calle, numero, ciudad, estado, codigoPostal, token){
        if (!token) {
            throw new Error("Se debe tener una sesión activa para guardar una dirección")
        }

        const response = await fetch(`${BASE_URL}/direcciones`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ calle, numero, ciudad, estado, codigoPostal })
        });

        const data = await response.json();

        if(!response.ok){
            throw new Error(data.error || "Ocurrio un error al iniciar sesion")
        }

    }
}

export default DireccionService;