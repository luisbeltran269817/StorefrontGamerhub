import AuthService from '../services/AuthService.js'
import CarritoService from '../services/CarritoService.js'

document.addEventListener('DOMContentLoaded', async () => {

     if (!AuthService.isAuthenticated()) {
        window.location.href = '/templates/inicioSesion.html'
        return
    }
    const token = AuthService.getToken()

    const contenedor = document.querySelector('main.container')

    if (!contenedor) {
      console.error('No se encontró main.container')
      return
    }   
    const resumen = contenedor.querySelector('.resumenCompra-card')
    const botonContinuar = contenedor.querySelector('.btn-primary')

    if (!resumen) {
        console.error('No se encontró el resumen de compra')
        return
    }

    if (!contenedor || !resumen) {
        console.error('No se encontró el contenedor del carrito')
        return
    }

    // Eliminar las tarjetas de ejemplo del HTML.
    // Se reemplazan por los productos reales del usuario.
    contenedor.querySelectorAll('.producto-card-grid').forEach(card => {
        card.remove()
    })

    function obtenerImagen(url) {
        if (!url) return '/imgs/escudo.png'
        if (url.startsWith('http://') || url.startsWith('https://')) {
            return url
        }
        if (url.startsWith('/')) return url
        if (url.startsWith('imgs/')) return `/${url}`
        return `/imgs/${url}`
    }

    function dinero(valor) {
        return Number(valor ?? 0).toFixed(2)
    }

    // Actualizar resumen de compra
    function actualizarResumen(carrito) {

        const textoIzquierdo = resumen.querySelector('.texto-izq')
        const textoDerecho = resumen.querySelector('.texto-der')
        const total = resumen.querySelector('.resumenCompra-card-total')

        textoIzquierdo.innerHTML = `
            Subtotal (${carrito.totalArticulos} artículos):<br>
            Envío express DHL:<br>
            Impuestos IVA:
        `

        textoDerecho.innerHTML = `
            $${dinero(carrito.total)}<br>
            $0.00 (Gratis)<br>
            $0.00 (Incluidos)
        `

        total.textContent = `Total a pagar: $${dinero(carrito.total)}`
    }

    // Mostrar los productos del carrito
    function mostrarCarrito(carrito) {

        const detalles = carrito.detalles || []

        // Limpiar tarjetas anteriores
        contenedor.querySelectorAll('.producto-card-grid').forEach(card => {
            card.remove()
        })

        contenedor.querySelector('.carrito-vacio')?.remove()

        if (detalles.length === 0) {

            const mensaje = document.createElement('p')

            mensaje.className = 'carrito-vacio'
            mensaje.textContent = 'Tu carrito está vacío.'

            resumen.before(mensaje)

        } else {

            detalles.forEach(d => {

                const tarjeta = document.createElement('div')

                tarjeta.className = 'producto-card-grid'

                tarjeta.innerHTML = `

                    <div class="producto-card-imagen">
                        <img
                            src="${obtenerImagen(d.imagenUrl)}"
                            alt="${d.nombre}">
                    </div>

                    <div class="producto-card-nombre">
                        ${d.nombre}
                    </div>

                    <div class="producto-card-soporteFisico">
                        ${d.plataforma}
                    </div>

                    <div class="producto-card-precioUnitario">
                        Unitario $${dinero(d.precioUnitario)}
                    </div>

                    <div class="producto-card-precioTotal">
                        $${dinero(d.subtotal)}
                    </div>

                    <div class="contador-productos-carrito">

                        <button
                            type="button"
                            data-id="${d.id}"
                            data-cantidad="${d.cantidad - 1}">
                            -
                        </button>

                        <div class="contador-cantidad">
                            ${d.cantidad}
                        </div>

                        <button
                            type="button"
                            data-id="${d.id}"
                            data-cantidad="${d.cantidad + 1}">
                            +
                        </button>

                    </div>
                `

                resumen.before(tarjeta)

            })
        }

        actualizarResumen(carrito)
    }

    // Escuchar los botones + y -
    contenedor.addEventListener('click', async event => {

        const boton = event.target.closest('button[data-id][data-cantidad]')

        if (!boton) return

        try {

            const carritoActualizado = await CarritoService.actualizarCantidad(
                Number(boton.dataset.id),
                Number(boton.dataset.cantidad),
                token
            )

            mostrarCarrito(carritoActualizado)

        } catch (error) {

            console.error('Error al actualizar carrito:', error)

            alert(error.message)
        }
    })

    // Continuar con la compra
    if (botonContinuar) {

        botonContinuar.onclick = event => {

            event.preventDefault()

            window.location.href = '/templates/finalizarCompra.html'
        }
    }

    // Navegación de los enlaces existentes
    document.addEventListener('click', event => {

        const enlace = event.target.closest('a[href]')

        if (!enlace) return

        const rutas = {
            '/catalogo': '/templates/catalogo.html',
            '/carrito': '/templates/carrito.html',
            '/inicioSesion': '/templates/inicioSesion.html',
            '/registro': '/templates/registro.html',
            '/prueba': '/templates/catalogo.html'
        }

        const destino = rutas[enlace.getAttribute('href')]

        if (destino) {
            event.preventDefault()
            window.location.href = destino
        }
    })

    // Obtener carrito desde el backend y mostrarlo en la pagina
    try {
        const carrito = await CarritoService.obtenerCarrito(token)
        mostrarCarrito(carrito)
    } catch (error) {
        console.error('Error al cargar carrito:', error)
        alert(error.message)
    }

})