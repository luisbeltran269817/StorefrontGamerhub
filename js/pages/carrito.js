import AuthService from '../services/AuthService.js'
import CarritoService from '../services/CarritoService.js'

document.addEventListener('DOMContentLoaded', async ()=>{

    //si no hay sesion, redirige a inicio de sesion
    if(!AuthService.isAuthenticated()){
        window.location.href = 'inicioSesion.html'
        return
    }

    const token = AuthService.getToken()
    const lista = document.getElementById('lista-carrito')
    const mensajeVacio = document.getElementById('carrito-vacio')
    const resumen = document.getElementById('resumen-compra')
    const btnContinuar = document.getElementById('btn-continuar')

    function mostrarCarrito(carrito){
        //si el carrito esta vacio solo se muestra el mensaje, sin resumen ni boton
        if(carrito.detalles.length === 0){
            lista.innerHTML = ''
            mensajeVacio.style.display = ''
            resumen.style.display = 'none'
            btnContinuar.style.display = 'none'
            return
        }

        mensajeVacio.style.display = 'none'
        resumen.style.display = ''
        btnContinuar.style.display = ''

        //se crea una card por cada producto del carrito
        lista.innerHTML = carrito.detalles.map(d => `
            <div class="producto-card-grid">
                <div class="producto-card-imagen"><img src="${d.imagenUrl}" alt="${d.nombre}"></div>
                <div class="producto-card-nombre">${d.nombre}</div>
                <div class="producto-card-soporteFisico">${d.plataforma}</div>
                <div class="producto-card-precioUnitario">Unitario $${d.precioUnitario.toFixed(2)}</div>
                <div class="producto-card-precioTotal">$${d.subtotal.toFixed(2)}</div>
                <div class="contador-productos-carrito">
                    <button type="button" data-id="${d.id}" data-cantidad="${d.cantidad - 1}">-</button>
                    <div class="contador-cantidad">${d.cantidad}</div>
                    <button type="button" data-id="${d.id}" data-cantidad="${d.cantidad + 1}">+</button>
                </div>
            </div>
        `).join('')

        //resumen de compra, el backend ya manda totalArticulos y total
        document.getElementById('resumen-articulos').textContent = carrito.totalArticulos
        document.getElementById('resumen-subtotal').textContent = `$${carrito.total.toFixed(2)}`
        document.getElementById('resumen-total').textContent = `Total a pagar: $${carrito.total.toFixed(2)}`
    }

    //botones - y +, igual se escucha en la lista porque las cards se crean con js
    lista.addEventListener('click', async (e)=>{
        const boton = e.target.closest('button[data-id]')
        if(!boton) return

        try {
            const carrito = await CarritoService.actualizarCantidad(Number(boton.dataset.id), Number(boton.dataset.cantidad), token)
            mostrarCarrito(carrito)
        } catch (error) {
            alert(error.message)
        }
    })

    btnContinuar.addEventListener('click', ()=>{
        window.location.href = 'finalizarCompra.html'
    })

    try {
        mostrarCarrito(await CarritoService.obtenerCarrito(token))
    } catch (error) {
        alert(error.message)
    }
})