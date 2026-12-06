import AuthService from '../services/AuthService.js'
import CatalogoService from '../services/CatalogoService.js'
import CarritoService from '../services/CarritoService.js'

document.addEventListener('DOMContentLoaded', () => {

    // Elementos existentes en catalogo.html
    const grid = document.querySelector('.catalogo-grid')
    const total = document.querySelector('.catalogo-header span')
    const formBusqueda = document.querySelector('.catalogo-busqueda')
    const inputBuscar = document.getElementById('buscar')
    const selectOrden = document.getElementById('orden')
    const botonesPlataforma = document.querySelectorAll('.btn-plataforma')

    if (!grid || !formBusqueda || !inputBuscar || !selectOrden) {
        console.error('No se encontraron los elementos del catálogo')
        return
    }

    let plataforma = ''

    // Construye la ruta de la imagen
    function obtenerImagen(url) {
        if (!url) return '/imgs/escudo.png'

        if (url.startsWith('http://') || url.startsWith('https://')) {
            return url
        }

        if (url.startsWith('/')) return url

        if (url.startsWith('imgs/')) return `/${url}`

        return `/imgs/${url}`
    }

    // Cargar productos desde el backend y generar las tarjetas en el HTML
    async function cargarCatalogo() {
        try {

            const productos = await CatalogoService.obtenerCatalogo(
                plataforma,
                inputBuscar.value.trim(),
                selectOrden.value
            )

            total.textContent = `${productos.length} juegos`

            if (productos.length === 0) {
                grid.innerHTML = `
                    <p class="catalogo-card-descripcion">
                        No se encontraron productos.
                    </p>
                `
                return
            }

            // Generar tarjetas usando las clases del HTML original
            grid.innerHTML = productos.map(p => `
                <article class="catalogo-card">

                    <a href="/templates/verProducto.html?id=${p.varianteId}" class="catalogo-card-imagen">
                        <img
                            src="${obtenerImagen(p.imagenUrl)}"
                            alt="${p.nombre}">
                    </a>

                    <p class="catalogo-card-plataforma">
                        ${p.plataforma}
                    </p>

                    <h3>${p.nombre}</h3>

                    <p class="catalogo-card-descripcion">
                        ${p.descripcion}
                    </p>

                    <div class="catalogo-card-compra">

                        <div>
                            <p class="catalogo-card-precio-label">
                                PRECIO
                            </p>

                            <p class="catalogo-card-precio">
                                $${Number(p.precio).toFixed(2)}
                            </p>
                        </div>

                        <button
                            type="button"
                            class="btn-agregar"
                            data-id="${p.varianteId}"
                            ${p.stock <= 0 ? 'disabled' : ''}>

                            <img
                                src="/imgs/carritoCatalogo.png"
                                alt="Añadir al carrito">

                        </button>

                    </div>

                </article>
            `).join('')

        } catch (error) {
            console.error('Error al cargar catálogo:', error)
            alert(error.message)
        }
    }

    // Buscar productos
    formBusqueda.addEventListener('submit', event => {
        event.preventDefault()
        cargarCatalogo()
    })

    // Ordenar productos
    // Sobrescribe el onchange inline del HTML para evitar recargar la página
    selectOrden.onchange = () => {
        cargarCatalogo()
    }

    // Filtrar por plataforma
    botonesPlataforma.forEach(boton => {

        boton.addEventListener('click', event => {

            event.preventDefault()

            const url = new URL(
                boton.getAttribute('href'),
                window.location.origin
            )

            plataforma = url.searchParams.get('plataforma') || ''

            botonesPlataforma.forEach(b => {
                b.classList.remove('activo')
            })

            boton.classList.add('activo')

            cargarCatalogo()
        })
    })

    // Agregar productos al carrito
    grid.addEventListener('click', async event => {
        const boton = event.target.closest('.btn-agregar[data-id]')
        if (!boton) return
        event.preventDefault()
        if (!AuthService.isAuthenticated()) {
            window.location.href = '/templates/inicioSesion.html'
            return
        }

        try {
            await CarritoService.agregarProducto(
                Number(boton.dataset.id),1,AuthService.getToken())
                alert('Producto agregado al carrito')

        } catch (error) {
            console.error('Error al agregar producto:', error)
            alert(error.message)
        }
    })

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

    // Carga inicial
    cargarCatalogo()

})