class Producto {
    constructor(id, nombre, precio, categoria, stock) {
        this.id = id;
        this.nombre = nombre;
        this.precio = precio;
        this.categoria = categoria;
        this.stock = stock;
    }

    venderUnidad() {
        if (this.stock <= 0) {
            return false;
        }
        this.stock = this.stock - 1;
        return true;
    }
}

let productos = [
    new Producto(1, "Teclado mecánico", 45000, "Periféricos", 10),
    new Producto(2, "Mouse gamer", 20000, "Periféricos", 15),
    new Producto(3, "Monitor", 180000, "Pantallas", 5)
];

let siguienteId = 4;

const formulario = document.querySelector("#form-producto");
const inputNombre = document.querySelector("#input-nombre");
const inputPrecio = document.querySelector("#input-precio");
const inputCategoria = document.querySelector("#input-categoria");
const inputStock = document.querySelector("#input-stock");
const inputBuscar = document.querySelector("#input-buscar");
const contenedorProductos = document.querySelector("#contenedor-productos");
const mensajeFeedback = document.querySelector("#mensaje-feedback");

function mostrarMensaje(texto, tipo) {
    mensajeFeedback.textContent = texto;
    mensajeFeedback.className = "feedback";
    if (tipo) {
        mensajeFeedback.classList.add(tipo);
    }
}

function obtenerProductosFiltrados() {
    const consulta = inputBuscar.value.trim().toLowerCase();
    if (consulta === "") {
        return productos;
    }
    return productos.filter(function (prod) {
        return (
            prod.nombre.toLowerCase().includes(consulta) ||
            prod.categoria.toLowerCase().includes(consulta)
        );
    });
}

function renderizarProductos() {
    const listaVisible = obtenerProductosFiltrados();
    contenedorProductos.innerHTML = "";

    if (listaVisible.length === 0) {
        contenedorProductos.innerHTML = `<p>No hay productos para mostrar.</p>`;
        return;
    }

    listaVisible.forEach(function (prod) {
        const tarjeta = document.createElement("article");
        tarjeta.className = "item-producto";
        tarjeta.innerHTML = `
            <div>
                <h3>${prod.nombre}</h3>
                <p>Categoría: ${prod.categoria} · Precio: $${prod.precio} · Stock: ${prod.stock}</p>
            </div>
            <div class="acciones">
                <button type="button" class="btn btn-vender" data-accion="vender" data-id="${prod.id}">Vender 1</button>
                <button type="button" class="btn btn-eliminar" data-accion="eliminar" data-id="${prod.id}">Eliminar</button>
            </div>
        `;
        contenedorProductos.appendChild(tarjeta);
    });
}

formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();

    const nombre = inputNombre.value.trim();
    const precio = Number(inputPrecio.value);
    const categoria = inputCategoria.value.trim();
    const stock = Number(inputStock.value);

    if (nombre === "" || categoria === "" || isNaN(precio) || precio <= 0 || isNaN(stock) || stock < 0) {
        mostrarMensaje("Completá nombre, categoría, precio mayor a 0 y stock válido.", "error");
        return;
    }

    const nuevoProducto = new Producto(siguienteId, nombre, precio, categoria, stock);
    productos.push(nuevoProducto);
    siguienteId++;

    formulario.reset();
    renderizarProductos();
    mostrarMensaje(`Se agregó "${nuevoProducto.nombre}" al catálogo.`, "exito");
});

inputBuscar.addEventListener("keyup", function () {
    renderizarProductos();
    const texto = inputBuscar.value.trim();
    if (texto === "") {
        mostrarMensaje("Mostrando todos los productos del catálogo.");
    } else {
        mostrarMensaje(`Filtrando por "${texto}".`);
    }
});

contenedorProductos.addEventListener("click", function (evento) {
    const boton = evento.target.closest("button");
    if (!boton) {
        return;
    }

    const idProducto = Number(boton.dataset.id);
    const accion = boton.dataset.accion;
    const productoEncontrado = productos.find(function (prod) {
        return prod.id === idProducto;
    });

    if (!productoEncontrado) {
        return;
    }

    if (accion === "vender") {
        const vendio = productoEncontrado.venderUnidad();
        if (vendio) {
            renderizarProductos();
            mostrarMensaje(`Vendiste 1 unidad de "${productoEncontrado.nombre}". Stock restante: ${productoEncontrado.stock}.`, "exito");
        } else {
            mostrarMensaje(`Sin stock disponible para "${productoEncontrado.nombre}".`, "error");
        }
    }

    if (accion === "eliminar") {
        productos = productos.filter(function (prod) {
            return prod.id !== idProducto;
        });
        renderizarProductos();
        mostrarMensaje(`Se eliminó "${productoEncontrado.nombre}" del catálogo.`, "exito");
    }
});

renderizarProductos();