const URL_DATOS_PRODUCTOS = "./data/productos.json";

let catalogoProductos = [];
let carritoCompras = [];

function normalizarCatalogo(lista) {
    return lista.map(function (item, indice) {
        const { id, nombre, precio, categoria, stock } = item || {};
        return {
            id: id || (indice + 1),
            nombre: nombre || "Producto AVX",
            precio: Number(precio || 0),
            categoria: categoria || "General",
            stock: Number(stock || 0)
        };
    });
}

async function obtenerProductosDesdeJson() {
    const respuesta = await fetch(URL_DATOS_PRODUCTOS);
    if (!respuesta.ok) {
        throw new Error(`No se pudo cargar el catálogo (${respuesta.status})`);
    }
    const datos = await respuesta.json();
    if (!Array.isArray(datos)) {
        throw new Error("El archivo JSON no contiene un listado válido");
    }
    return normalizarCatalogo(datos);
}

function obtenerProductosFiltrados() {
    const consulta = (elementosDOM.buscador.value || "").trim().toLowerCase();
    return consulta === ""
        ? catalogoProductos
        : catalogoProductos.filter(function (producto) {
            const { nombre, categoria } = producto;
            return (
                nombre.toLowerCase().includes(consulta) ||
                categoria.toLowerCase().includes(consulta)
            );
        });
}

function sincronizarVistaYStorage() {
    guardarStorageJSON(CLAVES_STORAGE.catalogo, catalogoProductos);
    guardarStorageJSON(CLAVES_STORAGE.carrito, carritoCompras);
    renderizarCatalogoDOM(obtenerProductosFiltrados());
    renderizarCarritoDOM(carritoCompras);
}

function agregarProductoAlCarrito(idProducto) {
    const producto = catalogoProductos.find(function (item) {
        return item.id === idProducto;
    });

    if (!producto || producto.stock <= 0) {
        mostrarAlerta("Sin stock", "No hay unidades disponibles de este producto.", "warning");
        return;
    }

    const existente = carritoCompras.find(function (item) {
        return item.id === idProducto;
    });

    if (existente) {
        if (existente.cantidad + 1 > producto.stock) {
            mostrarAlerta("Stock limitado", `Solo hay ${producto.stock} unidades disponibles.`, "warning");
            return;
        }
        existente.cantidad += 1;
    } else {
        const { id, nombre, precio } = producto;
        carritoCompras.push({
            id: id,
            nombre: nombre,
            precio: precio,
            cantidad: 1
        });
    }

    sincronizarVistaYStorage();
    mostrarAlerta("Agregado", `"${producto.nombre}" se añadió al carrito.`, "success");
}

function modificarCantidadCarrito(idProducto, delta) {
    const itemCarrito = carritoCompras.find(function (item) {
        return item.id === idProducto;
    });
    const productoCatalogo = catalogoProductos.find(function (prod) {
        return prod.id === idProducto;
    });

    if (!itemCarrito) {
        return;
    }

    const nuevaCantidad = itemCarrito.cantidad + delta;

    if (nuevaCantidad <= 0) {
        eliminarItemCarrito(idProducto);
        return;
    }

    if (productoCatalogo && nuevaCantidad > productoCatalogo.stock) {
        mostrarAlerta("Stock máximo", `Solo podés llevar hasta ${productoCatalogo.stock} unidades.`, "warning");
        return;
    }

    itemCarrito.cantidad = nuevaCantidad;
    sincronizarVistaYStorage();
}

function eliminarItemCarrito(idProducto) {
    carritoCompras = carritoCompras.filter(function (item) {
        return item.id !== idProducto;
    });
    sincronizarVistaYStorage();
}

function vaciarCarrito() {
    carritoCompras = [];
    borrarClaveStorage(CLAVES_STORAGE.carrito);
    renderizarCarritoDOM(carritoCompras);
    mostrarAlerta("Carrito vacío", "Se eliminaron todos los productos del carrito.", "info");
}

function confirmarCompra() {
    if (carritoCompras.length === 0) {
        mostrarAlerta("Carrito vacío", "Agregá al menos un producto antes de confirmar.", "info");
        return;
    }

    const totalCompra = carritoCompras.reduce(function (acum, item) {
        return acum + (item.precio * item.cantidad);
    }, 0);

    catalogoProductos = catalogoProductos.map(function (producto) {
        const enCarrito = carritoCompras.find(function (item) {
            return item.id === producto.id;
        });
        const cantidadDescontar = enCarrito ? enCarrito.cantidad : 0;
        const nuevoStock = producto.stock - cantidadDescontar;
        return {
            id: producto.id,
            nombre: producto.nombre,
            precio: producto.precio,
            categoria: producto.categoria,
            stock: nuevoStock > 0 ? nuevoStock : 0
        };
    });

    carritoCompras = [];
    sincronizarVistaYStorage();
    mostrarAlerta("¡Compra confirmada!", `Pedido registrado en AVX Hardware por un total de $${totalCompra}.`, "success");
}

async function iniciarSimulador(forzarDesdeJson) {
    elementosDOM.btnRecargarJson.disabled = true;
    actualizarEstadoConexion("Cargando catálogo…");

    try {
        const guardadoCatalogo = !forzarDesdeJson ? leerStorageJSON(CLAVES_STORAGE.catalogo, null) : null;
        const guardadoCarrito = !forzarDesdeJson ? leerStorageJSON(CLAVES_STORAGE.carrito, []) : [];

        if (Array.isArray(guardadoCatalogo) && guardadoCatalogo.length > 0) {
            catalogoProductos = normalizarCatalogo(guardadoCatalogo);
        } else {
            catalogoProductos = await obtenerProductosDesdeJson();
        }

        carritoCompras = Array.isArray(guardadoCarrito) ? guardadoCarrito : [];
        sincronizarVistaYStorage();
        actualizarEstadoConexion("Catálogo sincronizado");

        if (forzarDesdeJson) {
            mostrarAlerta("Catálogo actualizado", "Datos cargados correctamente desde data/productos.json.", "success");
        }
    } catch (error) {
        actualizarEstadoConexion("Error de carga");
        renderizarCatalogoDOM([]);
        renderizarCarritoDOM([]);
        mostrarAlerta("Error al cargar datos", "No se pudo leer el catálogo. Verificá que el proyecto corra en un servidor local.", "error");
    } finally {
        elementosDOM.btnRecargarJson.disabled = false;
    }
}

elementosDOM.buscador.addEventListener("input", function () {
    renderizarCatalogoDOM(obtenerProductosFiltrados());
});

elementosDOM.btnRecargarJson.addEventListener("click", function () {
    iniciarSimulador(true);
});

elementosDOM.listaProductos.addEventListener("click", function (evento) {
    const boton = evento.target.closest("button[data-accion='agregar']");
    if (!boton) {
        return;
    }
    agregarProductoAlCarrito(Number(boton.dataset.id));
});

elementosDOM.itemsCarrito.addEventListener("click", function (evento) {
    const boton = evento.target.closest("button[data-accion]");
    if (!boton) {
        return;
    }
    const idProducto = Number(boton.dataset.id);
    const accion = boton.dataset.accion;

    if (accion === "sumar") {
        modificarCantidadCarrito(idProducto, 1);
    } else if (accion === "restar") {
        modificarCantidadCarrito(idProducto, -1);
    } else if (accion === "quitar") {
        eliminarItemCarrito(idProducto);
    }
});

elementosDOM.btnVaciarCarrito.addEventListener("click", vaciarCarrito);
elementosDOM.btnConfirmarCompra.addEventListener("click", confirmarCompra);

iniciarSimulador(false);