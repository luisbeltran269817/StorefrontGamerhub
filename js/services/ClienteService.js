const BASE_URL = 'http://localhost:8080/api';

class ClienteService{
    static async registrar(nombre, correo, contrasena, telefono){
        const response = await fetch(`${BASE_URL}/clientes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombre, correo, contrasena, telefono })
        })

        //se convierte la respuesta json
        const data = await response.json();
        
        //validacion si la respuesta no esta bien
        if(!response.ok){
            throw new Error(data.detalles)
        }

    }
}

export default ClienteService