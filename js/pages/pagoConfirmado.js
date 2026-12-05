//da formato de precio con 2 decimales
const formatearPrecio = (cantidad) => `$${cantidad.toFixed(2)}`

//html de un articulo de la orden
const plantillaArticulo = (detalle) => `
    <article class="confirmacion-producto">
        <div class="confirmacion-producto-imagen">
            <img src="${detalle.imagenUrl}" alt="${detalle.nombre}">
        </div>
        <div class="confirmacion-producto-info">
            <h3>${detalle.nombre}</h3>
            <p class="confirmacion-producto-plataforma">${detalle.plataforma} - x${detalle.cantidad}</p>
            <p class="confirmacion-producto-precio">${formatearPrecio(detalle.subtotal)}</p>
        </div>
    </article>`

document.addEventListener('DOMContentLoaded', ()=>{

    const ordenGuardada = sessionStorage.getItem('ordenConfirmada')

    //si no hay orden se regresa al catalogo
    if(!ordenGuardada){
        window.location.href = 'catalogo.html'
        return
    }

    const orden = JSON.parse(ordenGuardada)

    const unidades = orden.detalles.reduce((total, detalle) => total + detalle.cantidad, 0)

    document.getElementById('orden-folio').textContent = `#${orden.folio}`
    document.getElementById('orden-total').textContent = `${formatearPrecio(orden.total)} USD`
    document.getElementById('titulo-articulos').textContent = `Artículos adquiridos (${unidades})`
    document.getElementById('lista-articulos').innerHTML = orden.detalles.map(plantillaArticulo).join('')
    document.getElementById('orden-subtotal').textContent = `${formatearPrecio(orden.total)} USD`
})