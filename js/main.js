const CLAVE_STORAGE_PRODUCTOS = "avx_productos";
const CLAVE_STORAGE_ID = "avx_siguiente_id";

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

const productosIniciales = [
    new Producto(1, "Teclado mecánico", 45000, "Periféricos", 10),
    new Producto(2, "Mouse gamer", 20000, "Periféricos", 15),
    new Producto(3, "Monitor", 180000, "Pantallas", 5)
];

function cargarProductosDesdeStorage() {
    const guardadosRaw = localStorage.getItem(CLAVE_STORAGE_PRODUCTOS);
    const parseados = guardadosRaw ? JSON.parse(guardadosRaw) : null;
    const listaBase = parseados ?? productosIniciales;

    return listaBase.map(function (item) {
        const { id, nombre, precio, categoria, stock } = item ?? {};
        return new Producto(id, nombre, precio, categoria, stock);
    });
}

function cargarSiguienteIdDesdeStorage(listaActual) {
    const idGuardado = localStorage.getItem(CLAVE_STORAGE_ID);
    const idNumero = idGuardado ? Number(idGuardado) : null;
    const maxId = listaActual.reduce(function (max, prod) {
        return prod.id > max ? prod.id : max;
    }, 0);
    return idNumero ?? (maxId + 1);
}

let productos = cargarProductosDesdeStorage();
let siguienteId = cargarSiguienteIdDesdeStorage(productos);

function guardarEstadoEnStorage() {
    localStorage.setItem(CLAVE_STORAGE_PRODUCTOS, JSON.stringify(productos));
    localStorage.setItem(CLAVE_STORAGE_ID, String(siguienteId));
}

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
    mensajeFeedback.className = tipo ? `feedback ${tipo}` : "feedback";
}

function obtenerProductosFiltrados() {
    const consulta = (inputBuscar?.value ?? "").trim().toLowerCase();
    return consulta === ""
        ? productos
        : productos.filter(function (prod) {
            const { nombre, categoria } = prod;
            return (
                nombre.toLowerCase().includes(consulta) ||
                categoria.toLowerCase().includes(consulta)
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
        const { id, nombre, precio, categoria, stock } = prod;
        const estadoStock = stock > 0 ? `Stock: ${stock}` : "Sin stock";
        const tarjeta = document.createElement("article");
        tarjeta.className = "item-producto";
        tarjeta.innerHTML = `
            <div>
                <h3>${nombre}</h3>
                <p>Categoría: ${categoria} · Precio: $${precio} · ${estadoStock}</p>
            </div>
            <div class="acciones">
                <button type="button" class="btn btn-vender" data-accion="vender" data-id="${id}">Vender 1</button>
                <button type="button" class="btn btn-eliminar" data-accion="eliminar" data-id="${id}">Eliminar</button>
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

    guardarEstadoEnStorage();
    formulario.reset();
    renderizarProductos();
    mostrarMensaje(`Se agregó "${nuevoProducto.nombre}" al catálogo y se guardó en Storage.`, "exito");
});

inputBuscar.addEventListener("keyup", function () {
    renderizarProductos();
    const texto = inputBuscar.value.trim();
    const mensaje = texto === ""
        ? "Mostrando todos los productos del catálogo."
        : `Filtrando por "${texto}".`;
    mostrarMensaje(mensaje);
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

    const { nombre } = productoEncontrado;

    if (accion === "vender") {
        const vendio = productoEncontrado.venderUnidad();
        if (vendio) {
            guardarEstadoEnStorage();
            renderizarProductos();
            mostrarMensaje(`Vendiste 1 unidad de "${nombre}". Stock restante: ${productoEncontrado.stock}.`, "exito");
        } else {
            mostrarMensaje(`Sin stock disponible para "${nombre}".`, "error");
        }
    }

    if (accion === "eliminar") {
        productos = productos.filter(function (prod) {
            return prod.id !== idProducto;
        });
        guardarEstadoEnStorage();
        renderizarProductos();
        mostrarMensaje(`Se eliminó "${nombre}" del catálogo y del Storage.`, "exito");
    }
});

renderizarProductos();