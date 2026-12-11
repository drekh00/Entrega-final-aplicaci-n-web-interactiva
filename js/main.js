class Producto {
    constructor(id, nombre, precio, categoria, stock) {
        this.id = id;
        this.nombre = nombre;
        this.precio = precio;
        this.categoria = categoria;
        this.stock = stock;
    }

    vender(cantidad) {
        if (isNaN(cantidad) || cantidad <= 0) {
            alert("Ingresá una cantidad válida mayor a cero.");
            return false;
        }

        if (cantidad > this.stock) {
            alert("No hay suficiente stock de " + this.nombre + ".");
            return false;
        }

        this.stock = this.stock - cantidad;
        return true;
    }
}

const teclado = new Producto(1, "Teclado mecánico", 45000, "Periféricos", 10);
const mouse = new Producto(2, "Mouse gamer", 20000, "Periféricos", 15);
const monitor = new Producto(3, "Monitor", 180000, "Pantallas", 5);

let productos = [teclado, mouse, monitor];
let siguienteId = 4;

console.log("Stock inicial del teclado:", teclado.stock);
teclado.vender(2);
console.log("Stock del teclado luego de vender 2:", teclado.stock);

function mostrarCatalogo(lista) {
    console.log("=== CATÁLOGO AVX HARDWARE ===");

    if (lista.length === 0) {
        console.log("No hay productos cargados.");
        alert("No hay productos cargados.");
    } else {
        for (let i = 0; i < lista.length; i++) {
            let item = lista[i];
            console.log(
                item.id + " - " + item.nombre +
                " | $" + item.precio +
                " | " + item.categoria +
                " | Stock: " + item.stock
            );
        }
        alert("Catálogo mostrado en la consola.");
    }
}

function buscarProducto(lista, nombreBuscado) {
    let textoBuscado = nombreBuscado.trim().toLowerCase();

    for (let i = 0; i < lista.length; i++) {
        if (lista[i].nombre.toLowerCase() === textoBuscado) {
            return lista[i];
        }
    }

    return null;
}

function agregarProducto(lista) {
    let nombre = prompt("Nombre del nuevo producto:");
    if (nombre === null || nombre.trim() === "") {
        alert("El nombre no puede estar vacío.");
    } else {
        let precio = Number(prompt("Precio del producto:"));
        let categoria = prompt("Categoría del producto:");
        let stock = Number(prompt("Stock inicial:"));

        if (isNaN(precio) || precio <= 0) {
            alert("Ingresá un precio válido.");
        } else if (categoria === null || categoria.trim() === "") {
            alert("La categoría no puede estar vacía.");
        } else if (isNaN(stock) || stock < 0) {
            alert("Ingresá un stock válido.");
        } else {
            const nuevo = new Producto(
                siguienteId,
                nombre.trim(),
                precio,
                categoria.trim(),
                stock
            );
            lista.push(nuevo);
            siguienteId++;
            console.log("Producto agregado:", nuevo);
            alert("Producto agregado: " + nuevo.nombre);
        }
    }
}

function quitarUltimoProducto(lista) {
    if (lista.length === 0) {
        alert("No hay productos para quitar.");
    } else {
        let eliminado = lista.pop();
        console.log("Producto eliminado:", eliminado.nombre);
        alert("Se eliminó: " + eliminado.nombre);
    }
}

function venderProducto(lista) {
    let nombre = prompt("¿Qué producto querés vender?");
    if (nombre !== null) {
        let encontrado = buscarProducto(lista, nombre);

        if (encontrado === null) {
            alert("No se encontró ese producto.");
        } else {
            let cantidad = Number(prompt("¿Cuántas unidades de " + encontrado.nombre + " querés vender?"));
            let vendio = encontrado.vender(cantidad);

            if (vendio) {
                let total = encontrado.precio * cantidad;
                console.log("Venta de " + cantidad + "x " + encontrado.nombre + " | Total: $" + total + " | Stock restante: " + encontrado.stock);
                alert("Venta realizada. Total: $" + total + " | Stock restante: " + encontrado.stock);
            }
        }
    }
}

alert("¡Bienvenido a AVX Hardware!");
let continuar = true;

while (continuar) {
    let opcion = prompt(
        "AVX HARDWARE - Elegí una opción:\n" +
        "1. Ver catálogo\n" +
        "2. Buscar producto por nombre\n" +
        "3. Agregar producto\n" +
        "4. Quitar último producto\n" +
        "5. Vender producto\n" +
        "6. Salir"
    );

    if (opcion === null || opcion === "6") {
        continuar = false;
        alert("Gracias por usar AVX Hardware.");
    } else {
        switch (opcion) {
            case "1":
                mostrarCatalogo(productos);
                break;
            case "2":
                let nombreBuscado = prompt("Ingresá el nombre del producto:");
                if (nombreBuscado !== null) {
                    let prod = buscarProducto(productos, nombreBuscado);
                    if (prod !== null) {
                        alert(prod.nombre + " - $" + prod.precio + " (Stock: " + prod.stock + ")");
                    } else {
                        alert("Producto no encontrado.");
                    }
                }
                break;
            case "3":
                agregarProducto(productos);
                break;
            case "4":
                quitarUltimoProducto(productos);
                break;
            case "5":
                venderProducto(productos);
                break;
            default:
                alert("Opción no válida. Elegí del 1 al 6.");
        }
    }
}