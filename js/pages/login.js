import AuthService from '../services/AuthService.js';

document.addEventListener('DOMContentLoaded', ()=>{
    //si ya hay sesion no tiene caso mostrar login, manda directo al catalogo
    if (AuthService.isAuthenticated()) {
        window.location.href = 'catalogo.html';
        return;
    }

    //el form no tenia clase ni id
    //pero el queryselector devuelve la primera instancia y solo hay un form
    const loginForm = document.querySelector('form');

    //aqui para poner mensajes de error
    const mensajeError = document.getElementById("mensaje-error")
    mensajeError.hidden = true
    

    loginForm.addEventListener("submit", async(e)=>{
        e.preventDefault()
        const correo = document.getElementById('correo').value.trim();
        const contrasena = document.getElementById('contrasenia').value;


        try {
            await AuthService.login(correo, contrasena);
            window.location.href = 'catalogo.html';
        } catch (error) {
         
            mensajeError.textContent = error.message
            mensajeError.hidden = false
        }

    })
})