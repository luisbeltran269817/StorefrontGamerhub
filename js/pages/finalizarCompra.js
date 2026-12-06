import AuthService from '../services/AuthService.js'
import DireccionService from '../services/DireccionService.js'
import OrdenService from '../services/OrdenService.js'
import CarritoService from '../services/CarritoService.js'

//formato de precio con 2 decimales
const formatearPrecio = (cantidad) => `$${cantidad.toFixed(2)}`

//html de un producto del resumen del pedido
const plantillaResumen = (detalle) => `
    <article class="resumen-item">
        <img src="${detalle.imagenUrl}" alt="${detalle.nombre}">
        <div class="resumen-info">
            <h3>${detalle.nombre}</h3>
            <p class="resumen-edicion">${detalle.plataforma} - x${detalle.cantidad}</p>
            <p class="resumen-precio">${formatearPrecio(detalle.subtotal)} USD</p>
        </div>
    </article>`

document.addEventListener('DOMContentLoaded', async ()=>{

    //si no hay sesion, redirige al login
    if(!AuthService.isAuthenticated()){
        window.location.href = 'inicioSesion.html'
        return
    }

    const token = AuthService.getToken()
    const listaDirecciones = document.getElementById('lista-direcciones')
    const form = document.querySelector('form')
    const botonPagar = form.querySelector('button[type="submit"]')

    //resumen del pedido con el contenido de carrito
    try {
        const carrito = await CarritoService.obtenerCarrito(token)
        document.getElementById('resumen-items').innerHTML = carrito.detalles.map(plantillaResumen).join('')
        document.getElementById('resumen-total').textContent = `${formatearPrecio(carrito.total)} USD`
        botonPagar.textContent = `Pagar ${formatearPrecio(carrito.total)} USD`
    } catch (error) {
        alert(error.message)
    }

    try {
        const direcciones = await DireccionService.listar(token)

        //por cada direccion se muestra una opcion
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

    //al pagar se crea la orden y se manda a pagoConfirmado
    form.addEventListener('submit', async (e)=>{
        e.preventDefault()

        const direccionId = Number(document.querySelector('input[name="direccion"]:checked').value)

        //estado de carga para que no se mande dos veces 
        const textoOriginal = botonPagar.textContent
        botonPagar.disabled = true
        botonPagar.textContent = 'Procesando...'

        try {
            const orden = await OrdenService.crear(direccionId, 'TARJETA', token)
            //la orden se guarda como texto para leerla en pagoConfirmado
            sessionStorage.setItem('ordenConfirmada', JSON.stringify(orden))
            window.location.href = 'pagoConfirmado.html'
        } catch (error) {
            alert(error.message)
        } finally {
            botonPagar.disabled = false
            botonPagar.textContent = textoOriginal
        }
    })
})