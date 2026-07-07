// =========================================================================
// OBTENCIÓN DE ELEMENTOS DEL HTML
// ¿Para qué?: Le decimos a JavaScript qué elementos de la página debe vigilar.
// =========================================================================
const botonesAgregar = document.querySelectorAll('.btn-agregar');
const listaCarritoHtml = document.getElementById('lista-carrito');
const totalPrecioHtml = document.getElementById('total-precio');
const btnWhatsapp = document.getElementById('btn-comprar-whatsapp');

const carritoFlotante = document.getElementById('carrito-flotante');
const btnAbrirCarrito = document.getElementById('btn-carrito-menu');
const btnAbrirCarritoMovil = document.getElementById('btn-carrito-flotante-movil');
const btnCerrarCarrito = document.getElementById('btn-cerrar-carrito');
// =========================================================================
// EL ESTADO DEL CARRITO (LA MEMORIA)
// ¿Por qué?: El carrito en sí no es el HTML, es un arreglo (lista) en memoria.
// =========================================================================
let carrito = [];
// =========================================================================
// Funcion De Carga Storage.
// =========================================================================
function cargarCarritoDesdeStorage() {
    const carritoGuardado = localStorage.getItem('carritoChila');

    if (carritoGuardado){
        carrito = JSON.parse(carritoGuardado);
        // Ojo aquí: Si cargamos datos, hay que pintar la interfaz de inmediato
        actualizarInterfazCarrito();
    }
}
// INVOCACIÓN REAL: Aquí le decimos a la computadora que ejecute la lógica inmediatamente al abrir la página
cargarCarritoDesdeStorage();

// =========================================================================
// FUNCIÓN 1: Escuchar los clics en los botones "¡Lo Quiero!"
// =========================================================================
botonesAgregar.forEach(boton => {
    boton.addEventListener('click', (evento) => {
      // Buscamos la tarjeta del producto más cercana al botón que se presionó 
      const tarjeta = evento.target.closest('.tarjeta-producto'); 

      const productoSeleccionado = {
        id: tarjeta.getAttribute('data-id'),
        nombre: tarjeta.getAttribute('data-nombre'),
        precio: parseInt(tarjeta.getAttribute('data-precio')), // parseInt convierte texto a número
        cantidad: 1
      };

      // Ejecutamos la función para añadir este objeto al carrito
      agregarAlCarrito(productoSeleccionado);
    });
});

// =========================================================================
// FUNCIÓN 2: Lógica para añadir o aumentar cantidad
// =========================================================================
function agregarAlCarrito(productoNuevo) {
    // ¿El producto ya existía en el carrito?
    const existe = carrito.find(item => item.id === productoNuevo.id);
    if (existe) {
        // Si ya existe, solo le sumamos 1 a su cantidad
        existe.cantidad++;
    } else {
        // Si es nuevo, lo empujamos (push) al arreglo del carrito
        carrito.push(productoNuevo);
    }

    // Cada vez que cambia el carrito, actualizamos la pantalla y guardamos
    guardarCarritoEnStorage();
    actualizarInterfazCarrito();

    mostrarAlertaGirasol(productoNuevo.nombre);
}

// FUNCIÓN DE ALMACENAMIENTO: Ahora está afuera, libre para que todos la usen
function guardarCarritoEnStorage() {
    const carritoTexto = JSON.stringify(carrito);
    localStorage.setItem('carritoChila', carritoTexto);
}

// FUNCIÓN ELIMINAR: Corregida para apuntar a las funciones globales exactas
function eliminarDelCarrito(idProducto) {
    const idTexto = String(idProducto);
    carrito = carrito.filter(producto => producto.id !== idTexto);

    guardarCarritoEnStorage();     // Ahora sí funciona porque la función está afuera
    actualizarInterfazCarrito();   // Corregido el nombre (quitamos el "Del")
}

// =========================================================================
// FUNCIÓN 3: Dibujar el carrito en el HTML y calcular el Total
// =========================================================================
function actualizarInterfazCarrito() {
    // 1. Limpiamos lo que había antes en el carrito para no duplicar visualmente
    listaCarritoHtml.innerHTML = '';
    let precioTotalGeneral = 0;

    // 2. Recorremos nuestro arreglo de memoria y creamos el HTML para cada elemento
    carrito.forEach(producto => {
        const li = document.createElement('li');
        const precioFormateado = new Intl.NumberFormat('es-CO').format(producto.precio * producto.cantidad);

       li.innerHTML = `
            <span>${producto.cantidad}x ${producto.nombre} - $${precioFormateado}</span>
            <button class="btn-eliminar" onclick='eliminarDelCarrito(${producto.id})'>&times;</button>
        `;

        listaCarritoHtml.appendChild(li);

        // Sumamos al acumulador total
        precioTotalGeneral += (producto.precio * producto.cantidad);
    });

    // 3. Mostramos el total matemático formateado en la pantalla
    totalPrecioHtml.textContent = "$" + new Intl.NumberFormat('es-CO').format(precioTotalGeneral);

    //Calculamos cuántos productos hay en total en el array
    let totalUnidades = 0;
    carrito.forEach(producto => {
        totalUnidades += producto.cantidad;
    });

    if (totalUnidades > 0) {
        btnAbrirCarrito.innerHTML = `<i class='bx bx-cart-alt bx-tada'></i> Carrito (${totalUnidades})`;

        if (btnAbrirCarritoMovil){
            btnAbrirCarritoMovil.innerHTML= `<i class='bx bx-cart-alt bx-tada'></i><span class="badge-carrito">${totalUnidades}</span>`;
        }
    } else {
        btnAbrirCarrito.innerHTML = `<i class='bx bx-cart-alt bx-tada'></i> Carrito`;

        if (btnAbrirCarritoMovil) {
            btnAbrirCarritoMovil.innerHTML = `<i class='bx bx-cart-alt bx-tada'></i>`;
        }
    }

    // 4. Actualizamos el enlace de WhatsApp con los nuevos productos
    actualizarEnlaceWhatsApp(precioTotalGeneral);
}
// =========================================================================
// FUNCIÓN 4: Construir el enlace dinámico de WhatsApp
// =========================================================================
function actualizarEnlaceWhatsApp(total) {
    const numeroTelefono = "573104663032";

    //Iniciamos el texto del mensaje
    let mensaje = "Hola Chila, me gustaría realizar el siguiente pedido:\n\n";

    // Recorremos el carrito para añadir cada producto al texto del mensaje
    carrito.forEach(producto => {
        const subtotal = producto.precio * producto.cantidad;
        const subtotalFormateado = new Intl.NumberFormat('es-CO').format(subtotal);
        mensaje += `• ${producto.cantidad}x ${producto.nombre} ($${subtotalFormateado})\n`;
    });

    // Añadimos el total general al mensaje
    const totalFormateado = new Intl.NumberFormat('es-CO').format(total);
    mensaje += `\n*Total a pagar:* $${totalFormateado}\n\nMuchas gracias.`;

    // encodeURIComponent convierte los espacios y saltos de línea en un formato que las URLs entienden
    const mensajeEncriptado = encodeURIComponent(mensaje);

    // Asignamos la URL final generada al botón de WhatsApp del HTML
    btnWhatsapp.href = `https://wa.me/${numeroTelefono}?text=${mensajeEncriptado}`;

// CONTROL DEL BOTÓN DE WHATSAPP SEGÚN EL CONTENIDO DEL CARRITO
    if (carrito.length > 0) {
        // Si hay productos, le quitamos la clase para que se encienda en verde
        btnWhatsapp.classList.remove('btn-deshabilitado');
    } else {
        // Si está vacío, le regresamos la clase para que se apague
        btnWhatsapp.classList.add('btn-deshabilitado');
    }
}
//  =========================================================================
//  FUNCION 5: CARRITO COMPRAS.
//  ========================================================================= 
function abrirPanel () {
    carritoFlotante.classList.add('activo');
}

function cerrarPanel () {
    carritoFlotante.classList.remove('activo');
}

// Oyentes de eventos (Event Listeners)
btnAbrirCarrito.addEventListener('click', abrirPanel);
btnCerrarCarrito.addEventListener('click', cerrarPanel);
btnAbrirCarritoMovil.addEventListener('click',abrirPanel);

// =========================================================================
// FUNCION GIRASOL
// =========================================================================
function mostrarAlertaGirasol(nombreProducto) {
    const alerta = document.createElement('div');
    alerta.classList.add('alerta-girasol');

    alerta.innerHTML = `🌻 <span>¡${nombreProducto} agregado con éxito!</span>`;
    
    document.body.appendChild(alerta);

    setTimeout(() => {
        alerta.classList.add('desvanecer');
        setTimeout (() => alerta.remove(), 400);
    },  2500);  
}