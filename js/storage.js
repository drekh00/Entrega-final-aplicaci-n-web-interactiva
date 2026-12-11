const CLAVES_STORAGE = {
    catalogo: "avx_final_catalogo",
    carrito: "avx_final_carrito"
};

function leerStorageJSON(clave, valorPorDefecto) {
    const crudo = localStorage.getItem(clave);
    if (!crudo) {
        return valorPorDefecto;
    }
    try {
        const parseado = JSON.parse(crudo);
        return parseado || valorPorDefecto;
    } catch (error) {
        return valorPorDefecto;
    }
}

function guardarStorageJSON(clave, datos) {
    localStorage.setItem(clave, JSON.stringify(datos));
}

function borrarClaveStorage(clave) {
    localStorage.removeItem(clave);
}

function vaciarStorageSimulador() {
    localStorage.removeItem(CLAVES_STORAGE.catalogo);
    localStorage.removeItem(CLAVES_STORAGE.carrito);
}