const BASE_URL = 'http://localhost:8080/api';

class AuthService{
    static async login(correo, contrasena) {

        const response = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ correo, contrasena })
        })
        
        //se convierte la respuesta json
        const data = await response.json();
        
        //validacion si la respuesta no esta bien
        if(!response.ok){
            throw new Error(data.error || "Ocurrio un error al iniciar sesion")
        }

        //se guarda el token en localstorage
        localStorage.setItem("token", data.token);

        //y se regresa el token
        return data.token;
    }

    //para cerrar sesion, quita el token
    static logout() {
        localStorage.removeItem('token');
    }

    //para saber si hay un usuario autenticado
    static isAuthenticated() {
        return !!localStorage.getItem('token');
    }

    //regresa el token guardado
    static getToken() {
        return localStorage.getItem('token');
    }
}

export default AuthService;