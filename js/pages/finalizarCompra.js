import AuthService from '../services/AuthService.js'
import DireccionService from '../services/DireccionService.js'

document.addEventListener('DOMContentLoaded', async ()=>{

    //si no hay sesion, redirige al login 
    if(!AuthService.isAuthenticated()){
        window.location.href = 'inicioSesion.html'
        return
    }

    const token = AuthService.getToken()
    const listaDirecciones = document.getElementById('lista-direcciones')

    try {
        const direcciones = await DireccionService.listar(token)

        //por cada direccion se pinta una opcion, el value es el id que se manda al pagar
        direcciones.forEach((direccion) => {
            listaDirecciones.innerHTML += `
                <label class="direccion-opcion" for="dir${direccion.id}">
                    <input type="radio" id="dir${direccion.id}" name="direccion" value="${direccion.id}" required>
                    <div class="direccion-datos">
                        <strong>Calle: ${direccion.calle}, #${direccion.numero}</strong>
                        <span>${direccion.ciudad}, ${direccion.estado}</span>
                        <span>Código Postal: ${direccion.codigoPostal}</span>
                    </div>
                </label>`
        })
    } catch (error) {
        alert(error.message)
    }
})