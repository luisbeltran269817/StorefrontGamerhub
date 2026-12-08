import AuthService from '../services/AuthService.js'
import PerfilService from '../services/PerfilService.js'

document.addEventListener('DOMContentLoaded', async () => {

    //si no hay sesion, redirige a inicio de sesion
    if (!AuthService.isAuthenticated()) {
        window.location.href = '/templates/inicioSesion.html'
        return
    }

    try {
        const perfil = await PerfilService.obtenerPerfil(AuthService.getToken())
        document.getElementById('perfil-nombre').textContent = perfil.nombre
        document.getElementById('perfil-correo').textContent = perfil.correo
    } catch (error) {
        //token vencido o invalido: se limpia y se manda a iniciar sesion
        AuthService.logout()
        alert(error.message)
        window.location.href = '/templates/inicioSesion.html'
    }

    const btnLogout = document.querySelector(".btnEliminarCategoria")
    btnLogout.addEventListener("click", async(e)=>{
        AuthService.logout()
        window.location.href = '/templates/inicioSesion.html'
    })
})
