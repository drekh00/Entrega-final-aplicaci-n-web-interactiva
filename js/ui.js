const elementosDOM = {
    estadoConexion: document.querySelector("#estado-conexion"),
    buscador: document.querySelector("#buscador-productos"),
    btnRecargarJson: document.querySelector("#btn-recargar-json"),
    listaProductos: document.querySelector("#lista-productos"),
    itemsCarrito: document.querySelector("#items-carrito"),
    totalUnidades: document.querySelector("#total-unidades"),
    totalImporte: document.querySelector("#total-importe"),
    btnVaciarCarrito: document.querySelector("#btn-vaciar-carrito"),
    btnConfirmarCompra: document.querySelector("#btn-confirmar-compra")
};

function mostrarAlerta(titulo, texto, icono) {
    if (window.Swal) {
        Swal.fire({
            title: titulo,
            text: texto,
            icon: icono,
            confirmButtonText: "Aceptar",
            background: "#1e293b",
            color: "#f8fafc"
        });
    }
}

function actualizarEstadoConexion(texto) {
    elementosDOM.estadoConexion.textContent = texto;
}

function renderizarCatalogoDOM(productos) {
    elementosDOM.listaProductos.innerHTML = "";

    if (productos.length === 0) {
        elementosDOM.listaProductos.innerHTML = `<p class="mensaje-vacio">No se encontraron productos con ese criterio.</p>`;
        return;
    }

    productos.forEach(function (producto) {
        const { id, nombre, precio, categoria, stock } = producto;
        const disponibilidad = stock > 0 ? `Stock: ${stock}` : "Agotado";
        const botonDeshabilitado = stock <= 0 ? "disabled" : "";

        const tarjeta = document.createElement("article");
        tarjeta.className = "tarjeta-producto";
        tarjeta.innerHTML = `
            <div>
                <h3>${nombre}</h3>
                <p class="meta-producto">${categoria} · $${precio} · ${disponibilidad}</p>
            </div>
            <button type="button" class="btn btn-primario" data-accion="agregar" data-id="${id}" ${botonDeshabilitado}>
                Agregar al carrito
            </button>
        `;
        elementosDOM.listaProductos.appendChild(tarjeta);
    });
}

function renderizarCarritoDOM(carrito) {
    elementosDOM.itemsCarrito.innerHTML = "";

    if (carrito.length === 0) {
        elementosDOM.itemsCarrito.innerHTML = `<p class="mensaje-vacio">El carrito está vacío.</p>`;
    } else {
        carrito.forEach(function (item) {
            const { id, nombre, precio, cantidad } = item;
            const subtotal = precio * cantidad;

            const fila = document.createElement("div");
            fila.className = "item-carrito";
            fila.innerHTML = `
                <div class="item-carrito-top">
                    <div>
                        <strong>${nombre}</strong>
                        <p class="meta-producto">$${precio} c/u · Subtotal: $${subtotal}</p>
                    </div>
                    <button type="button" class="btn btn-eliminar" data-accion="quitar" data-id="${id}">✕</button>
                </div>
                <div class="controles-cantidad">
                    <button type="button" class="btn btn-cantidad" data-accion="restar" data-id="${id}">-</button>
                    <span class="cantidad-valor">${cantidad}</span>
                    <button type="button" class="btn btn-cantidad" data-accion="sumar" data-id="${id}">+</button>
                </div>
            `;
            elementosDOM.itemsCarrito.appendChild(fila);
        });
    }

    const totalUnidades = carrito.reduce(function (acum, item) {
        return acum + item.cantidad;
    }, 0);

    const totalImporte = carrito.reduce(function (acum, item) {
        return acum + (item.precio * item.cantidad);
    }, 0);

    elementosDOM.totalUnidades.textContent = String(totalUnidades);
    elementosDOM.totalImporte.textContent = `$${totalImporte}`;
    elementosDOM.btnConfirmarCompra.disabled = carrito.length === 0;
    elementosDOM.btnVaciarCarrito.disabled = carrito.length === 0;
}