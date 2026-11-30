import AuthService from '../services/AuthService.js'
import DireccionService from '../services/DireccionService.js'

document.addEventListener('DOMContentLoaded', ()=>{

    //si no hay sesion, redirige a inicio de sesion
    if(!AuthService.isAuthenticated()){
        window.location.href = 'inicioSesion.html'
    }
    //conseguir el formulario y el token
   const direccionForm = document.querySelector('form')
   const token = AuthService.getToken()

   direccionForm.addEventListener("submit", async(e)=>{
        e.preventDefault()

        const calle = document.getElementById('calle').value
        const numero = document.getElementById('numero').value
        const ciudad = document.getElementById('ciudad').value
        const estado = document.getElementById('estado').value
        const codigoPostal = document.getElementById('codigoPostal').value


        try {
            await DireccionService.registrarDireccion(calle, numero, ciudad, estado, codigoPostal, token)
            //y esta pantalla surge de la de finalizar compra, hace sentido volver ahi una vez agregas la direccion
            window.location.href = 'finalizarCompra.html';
        } catch (error) {
            alert(error.message);
        }

    })
})