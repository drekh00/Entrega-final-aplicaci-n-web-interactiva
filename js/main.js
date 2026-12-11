const RUTA_JSON_LOCAL = "./data.json";
const CLAVE_STORAGE_PRODUCTOS = "avx_productos_v10";
const CLAVE_STORAGE_ID = "avx_siguiente_id_v10";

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

let productos = [];
let siguienteId = 4;
let peticionEnCurso = false;

const formulario = document.querySelector("#form-producto");
const inputNombre = document.querySelector("#input-nombre");
const inputPrecio = document.querySelector("#input-precio");
const inputCategoria = document.querySelector("#input-categoria");
const inputStock = document.querySelector("#input-stock");
const inputBuscar = document.querySelector("#input-buscar");
const btnRecargarCatalogo = document.querySelector("#btn-recargar-catalogo");
const contenedorProductos = document.querySelector("#contenedor-productos");
const mensajeFeedback = document.querySelector("#mensaje-feedback");
const avisoAsincrono = document.querySelector("#aviso-asincrono");

function notificarUsuario(titulo, texto, icono) {
    if (window.Swal) {
        Swal.fire({
            title: titulo,
            text: texto,
            icon: icono,
            confirmButtonText: "Aceptar",
            background: "#1f2937",
            color: "#f9fafb"
        });
    }
}

function mostrarMensaje(texto, tipo) {
    mensajeFeedback.textContent = texto;
    mensajeFeedback.className = tipo ? `feedback ${tipo}` : "feedback";
}

function guardarEstadoEnStorage() {
    localStorage.setItem(CLAVE_STORAGE_PRODUCTOS, JSON.stringify(productos));
    localStorage.setItem(CLAVE_STORAGE_ID, String(siguienteId));
}

function calcularSiguienteId(listaActual) {
    const maxId = listaActual.reduce(function (max, prod) {
        const idNum = Number(prod.id ?? 0);
        return idNum > max ? idNum : max;
    }, 0);
    return maxId + 1;
}

function mapearAProductos(listaCruda) {
    return listaCruda.map(function (item, indice) {
        const { id, nombre, precio, categoria, stock } = item ?? {};
        return new Producto(
            id ?? (indice + 1),
            nombre ?? "Producto sin nombre",
            Number(precio ?? 0),
            categoria ?? "General",
            Number(stock ?? 0)
        );
    });
}

async function solicitarCatalogoJSON() {
    const respuesta = await fetch(RUTA_JSON_LOCAL);
    if (!respuesta.ok) {
        throw new Error(`Error HTTP ${respuesta.status}`);
    }
    const datos = await respuesta.json();
    if (!Array.isArray(datos)) {
        throw new Error("El JSON recibido no es un array válido");
    }
    return mapearAProductos(datos);
}

function programarAvisoDeEntrada() {
    setTimeout(function () {
        avisoAsincrono.textContent = "AVX Hardware: catálogo sincronizado con data.json y listo para operar.";
    }, 2500);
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

async function cargarCatalogoInicial(forzarDesdeJson, mostrarAlertaExito) {
    peticionEnCurso = true;
    btnRecargarCatalogo.disabled = true;
    mensajeFeedback.style.display = "block";
    mostrarMensaje("Cargando productos…");

    try {
        const guardadosRaw = localStorage.getItem(CLAVE_STORAGE_PRODUCTOS);
        const tieneGuardados = !forzarDesdeJson && guardadosRaw;

        if (tieneGuardados) {
            const parseados = JSON.parse(guardadosRaw);
            productos = Array.isArray(parseados) ? mapearAProductos(parseados) : await solicitarCatalogoJSON();
            const idGuardado = Number(localStorage.getItem(CLAVE_STORAGE_ID));
            siguienteId = idGuardado > 0 ? idGuardado : calcularSiguienteId(productos);
        } else {
            productos = await solicitarCatalogoJSON();
            siguienteId = calcularSiguienteId(productos);
            guardarEstadoEnStorage();
        }

        renderizarProductos();
        mostrarMensaje(`${productos.length} productos disponibles en el catálogo.`, "exito");

        if (mostrarAlertaExito) {
            notificarUsuario("Catálogo actualizado", "Productos cargados con éxito desde data.json.", "success");
        }
    } catch (error) {
        mostrarMensaje("Error al cargar los productos del catálogo.", "error");
        notificarUsuario("Error de carga", "No se pudieron obtener los productos. Revisá el archivo data.json o tu servidor local.", "error");
    } finally {
        peticionEnCurso = false;
        btnRecargarCatalogo.disabled = false;
        mensajeFeedback.style.display = "none";
    }
}

formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();

    try {
        const nombre = inputNombre.value.trim();
        const precio = Number(inputPrecio.value);
        const categoria = inputCategoria.value.trim();
        const stock = Number(inputStock.value);

        if (nombre === "" || categoria === "" || isNaN(precio) || precio <= 0 || isNaN(stock) || stock < 0) {
            notificarUsuario("Datos incompletos", "Completá nombre, categoría, precio mayor a 0 y stock válido.", "warning");
            return;
        }

        const nuevoProducto = new Producto(siguienteId, nombre, precio, categoria, stock);
        productos.push(nuevoProducto);
        siguienteId++;

        guardarEstadoEnStorage();
        formulario.reset();
        renderizarProductos();
        notificarUsuario("Producto agregado", `"${nuevoProducto.nombre}" se sumó al catálogo.`, "success");
    } catch (error) {
        notificarUsuario("Error", "No se pudo agregar el producto. Intentá de nuevo.", "error");
    } finally {
        inputNombre.focus();
    }
});

inputBuscar.addEventListener("keyup", function () {
    renderizarProductos();
});

btnRecargarCatalogo.addEventListener("click", function () {
    if (!peticionEnCurso) {
        cargarCatalogoInicial(true, true);
    }
});

contenedorProductos.addEventListener("click", function (evento) {
    const boton = evento.target.closest("button");
    if (!boton) {
        return;
    }

    try {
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
                notificarUsuario("Venta registrada", `Vendiste 1 unidad de "${nombre}". Stock restante: ${productoEncontrado.stock}.`, "success");
            } else {
                notificarUsuario("Sin stock", `No quedan unidades disponibles de "${nombre}".`, "error");
            }
        }

        if (accion === "eliminar") {
            productos = productos.filter(function (prod) {
                return prod.id !== idProducto;
            });
            guardarEstadoEnStorage();
            renderizarProductos();
            notificarUsuario("Producto eliminado", `Se quitó "${nombre}" del catálogo.`, "info");
        }
    } catch (error) {
        notificarUsuario("Error en la operación", "No se pudo procesar la acción. Intentá de nuevo.", "error");
    }
});

programarAvisoDeEntrada();
cargarCatalogoInicial(false, false);