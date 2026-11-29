import ClienteService from '../services/ClienteService.js';
import AuthService from '../services/AuthService.js';

document.addEventListener('DOMContentLoaded', ()=>{
    //vuelvo a usar la logica del login, solo hay un form
    const registroForm = document.querySelector('form')

    registroForm.addEventListener("submit", async(e)=>{
        e.preventDefault()
        const nombre = document.getElementById('nombre').value.trim()
        const correo = document.getElementById('correo').value.trim()
        const contrasena = document.getElementById('contrasenia').value
        const telefono = document.getElementById('telefono').value


        try {
            await ClienteService.registrar(nombre, correo, contrasena, telefono);
            //tambien mando a llamar sesion para pues iniciar sesion de una vez :P y guardar el token en local storage
            await AuthService.login(correo, contrasena);
            window.location.href = 'catalogo.html';
        } catch (error) {
            alert(error.message);
        }

    })
})