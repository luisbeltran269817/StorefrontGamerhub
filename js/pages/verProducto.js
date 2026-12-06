import AuthService from '../services/AuthService.js'
import ProductoService from '../services/ProductoService.js'
import CarritoService from '../services/CarritoService.js'

document.addEventListener('DOMContentLoaded', async () => {

    const params = new URLSearchParams(window.location.search)
    //el id de la url es el varianteId (el mismo que manda el catalogo)
    const id = params.get('id')
    const varianteId = Number(id)

    if (!id) {
        window.location.href = '/templates/catalogo.html'
        return
    }

    const $ = (selector) => document.querySelector(selector)

    function obtenerImagen(url) {
        if (!url) return '/imgs/escudo.png'
        if (url.startsWith('http://') || url.startsWith('https://')) return url
        if (url.startsWith('/')) return url
        if (url.startsWith('imgs/')) return `/${url}`
        return `/imgs/${url}`
    }

    function dinero(valor) {
        return Number(valor ?? 0).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })
    }

    //galeria: maximo 4 fotos, el css usa #foto1..#foto4
    function mostrarGaleria(imagenes) {
        const galeria = $('.producto-galeria')
        const fotos = [...imagenes]
            .sort((a, b) => a.orden - b.orden)
            .slice(0, 4)

        if (fotos.length === 0) {
            galeria.hidden = true
            return
        }

        galeria.innerHTML = `
            ${fotos.map((f, i) => `
                <input type="radio" id="foto${i + 1}" name="foto" ${i === 0 ? 'checked' : ''}>
            `).join('')}

            <div class="producto-imagen-principal">
                ${fotos.map((f, i) => `
                    <img class="foto${i + 1}" src="${obtenerImagen(f.url)}" alt="Foto ${i + 1}">
                `).join('')}
            </div>

            <div class="producto-miniaturas">
                ${fotos.map((f, i) => `
                    <label for="foto${i + 1}">
                        <img src="${obtenerImagen(f.url)}" alt="Ver foto ${i + 1}">
                    </label>
                `).join('')}
            </div>
        `
    }

    //chips para cambiar entre variantes activas
    function mostrarVariantes(producto, activas, actual) {
        const contenedor = $('#variantes')
        if (activas.length < 2) {
            contenedor.hidden = true
            return
        }
        contenedor.innerHTML = activas.map(v => `
            <a href="/templates/verProducto.html?id=${v.id}"
               class="btn-plataforma ${v.id === actual.id ? 'activo' : ''}">
                ${v.plataforma} · ${v.soporteFisico}
            </a>
        `).join('')
    }

    function mostrarVariante(variante) {
        $('#plataforma').textContent = `${variante.plataforma} • ${variante.soporteFisico}`
        $('#precio').textContent = `$${dinero(variante.precio)}`

        $('#ficha-soporte').textContent = variante.soporteFisico ?? ''
        $('#ficha-region').textContent = variante.region ?? ''
        $('#ficha-idiomas').textContent = (variante.idiomas || []).map(i => i.nombre).join(', ')
        $('#ficha-dimensiones').textContent = variante.dimensiones ?? ''
        $('#ficha-estado').textContent =
            variante.stock > 0 ? '100% Nuevo y Sellado de Fábrica' : 'Agotado'

        const cantidad = $('#cantidad')
        cantidad.max = Math.max(1, Math.min(10, variante.stock))

        const boton = $('#btn-agregar')
        boton.disabled = variante.stock <= 0
        boton.textContent = variante.stock > 0 ? 'Agregar al Carrito' : 'Sin stock'
    }

    //botones + y - de la cantidad
    function activarContador() {
        const cantidad = $('#cantidad')
        $('#menos').onclick = () => {
            if (Number(cantidad.value) > Number(cantidad.min)) cantidad.value = Number(cantidad.value) - 1
        }
        $('#mas').onclick = () => {
            if (Number(cantidad.value) < Number(cantidad.max)) cantidad.value = Number(cantidad.value) + 1
        }
    }

    try {
        const producto = await ProductoService.obtenerProducto(id)

        document.title = producto.nombre
        $('#nombre').textContent = producto.nombre
        $('#marca').textContent = producto.categoria?.nombre ?? ''

        const descripcion = $('.producto-sinopsis')
        if (producto.descripcion) {
            $('#descripcion').textContent = producto.descripcion
        } else {
            descripcion.hidden = true
        }

        mostrarGaleria(producto.imagenes || [])

        const activas = (producto.variantes || []).filter(v => v.activo)
        const variante = activas.find(v => v.id === varianteId) || activas[0]

        if (!variante) {
            $('#sin-disponibilidad').hidden = false
            $('#detalle-variante').hidden = true
            return
        }

        mostrarVariantes(producto, activas, variante)
        mostrarVariante(variante)
        activarContador()

        //agregar al carrito
        $('#form-compra').addEventListener('submit', async (event) => {
            event.preventDefault()

            if (!AuthService.isAuthenticated()) {
                window.location.href = '/templates/inicioSesion.html'
                return
            }

            try {
                await CarritoService.agregarProducto(
                    variante.id,
                    Number($('#cantidad').value),
                    AuthService.getToken()
                )
                alert('Producto agregado al carrito')
            } catch (error) {
                alert(error.message)
            }
        })

    } catch (error) {
        console.error('Error al cargar producto:', error)
        alert(error.message)
        window.location.href = '/templates/catalogo.html'
    }
})
