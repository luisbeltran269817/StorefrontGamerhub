import OrdenService from '../services/OrdenService.js';
import AuthService from '../services/AuthService.js';

//convierte la fecha a un formato mas bonito para mostrar
function formatearFecha(fechaISO) {
    if (!fechaISO) return ''
    return new Date(fechaISO).toLocaleDateString('es-MX', {
        day: '2-digit', month: 'long', year: 'numeric'
    })
}

//convierte el texto del estado a minus con la primera letra en mayus
//ejemplo: PENDIENTE pasa a Pendiente
function capitalizar(texto) {
    if (!texto) return ''
    return texto.charAt(0).toUpperCase() + texto.slice(1).toLowerCase()
}

//funcion para crear una parte de los detalles
function crearDetalle(detalle) {
    return `
        <div class="detalles-ordenes">
            <div class="detalleorden-card-imagen">
                <img src="${detalle.imagenUrl}" alt="${detalle.nombre}">
            </div>
            <div class="detalleorden-card-nombre">${detalle.nombre}</div>
            <div class="detalleorden-card-plataforma">${detalle.plataforma}</div>
            <div class="detalleorden-card-cantidad">Cantidad: ${detalle.cantidad}</div>
            <div class="detalleorden-card-precio">$${detalle.subtotal}</div>
        </div>
    `
}

function crearTarjetaOrden(orden) {
    //por defecto se pone como que la orden aun no esta enviada
    let guiaHTML = 'Esta orden aun no se ha enviado'
    //si hay envio se pone la info
    if (orden.envio && orden.envio.numeroGuia) {
        guiaHTML = `
            <div class="detallesNumGuia">
                <img class="img-numGuia" src="/imgs/ordenes.png" alt="ordenes">
                <p class="orden-numeroGuia">Guía ${orden.envio.paqueteria}: ${orden.envio.numeroGuia}</p>
            </div>
        `
    }

    const detallesHTML = (orden.detalles || []).map(crearDetalle).join('')

    return `
        <div class="card-ordenes">
            <div class="orden-primerinfo">
                <h2 class="orden-folio">#${orden.folio}</h2>
                <p class="orden-estado">${capitalizar(orden.estado)}</p>
                <p class="orden-fecha">${formatearFecha(orden.fecha)}</p>
                <p style = "font-size: 2rem">${guiaHTML}</p>
            </div>

            <details>
                <summary>Ver detalles</summary>
                ${detallesHTML}
            </details>
        </div>
    `
}

document.addEventListener('DOMContentLoaded', () => {
    if (!AuthService.isAuthenticated()) {
        window.location.href = 'inicioSesion.html'
        return
    }

    const lista = document.getElementById('lista-ordenes')
    const botones = document.querySelectorAll('.filtros-pedidos button')

    async function cargarOrdenes(estado) {
        try {
            const ordenes = await OrdenService.listarOrdenes(AuthService.getToken(), estado)

            if (!ordenes || ordenes.length === 0) {
                if (estado) {
                    lista.innerHTML = `<p style = "font-size: 2rem">No tiene ordenes con estado ${capitalizar(estado)}</p>`;
                } else {
                    lista.innerHTML = '<p style = "font-size: 2rem">Aun no tiene ordenes</p>';
                }
                return;
            }

            lista.innerHTML = ordenes.map(crearTarjetaOrden).join('')
        } catch (error) {
            lista.innerHTML = `<p>${error.message}</p>`
        }
    }

    botones.forEach(boton => {
        boton.addEventListener('click', () => {
            botones.forEach(b => b.classList.remove('filtro-activo'))
            boton.classList.add('filtro-activo')
            cargarOrdenes(boton.dataset.estado)
        })
    })

    //primero carga todas las ordenes
    botones[0].classList.add('filtro-activo')
    cargarOrdenes()
})