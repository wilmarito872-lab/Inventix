// 🔓 Logout
function logout(){
    localStorage.removeItem("usuario");
    window.location.href = "login.html";
}

// 📌 Navegación
function mostrarSeccion(id){
    let secciones = document.querySelectorAll('.seccion');
    secciones.forEach(sec => sec.classList.add('oculto'));
    document.getElementById(id).classList.remove('oculto');
}

// 📦 Obtener productos
function obtenerProductos(){
    return JSON.parse(localStorage.getItem("productos")) || [];
}

// 📥 Obtener compras
function obtenerCompras(){
    return JSON.parse(localStorage.getItem("compras")) || [];
}

// 💾 Guardar compras
function guardarCompras(compras){
    localStorage.setItem("compras", JSON.stringify(compras));
}

// 🔽 Cargar productos en select
function cargarProductos(){
    let productos = obtenerProductos();
    let select = document.getElementById("productoSelect");

    select.innerHTML = "";

    productos.forEach((p, index) => {
        select.innerHTML += `<option value="${index}">${p.nombre}</option>`;
    });
}

// 📋 Mostrar inventario
function mostrarInventario(){
    let productos = obtenerProductos();
    let tabla = document.getElementById("tablaInventario");

    tabla.innerHTML = "";

    productos.forEach(p => {
        tabla.innerHTML += `
            <tr>
                <td>${p.nombre}</td>
                <td>${p.precio}</td>
                <td>${p.stock}</td>
            </tr>
        `;
    });
}

// ➕ Registrar compra
function agregarCompra(){
    let productos = obtenerProductos();
    let compras = obtenerCompras();

    let index = document.getElementById("productoSelect").value;
    let cantidad = document.getElementById("cantidad").value;

    if(cantidad === "" || cantidad <= 0){
        alert("Cantidad inválida");
        return;
    }

    let producto = productos[index];

    // aumentar stock
    producto.stock = parseInt(producto.stock) + parseInt(cantidad);

    compras.push({
        producto: producto.nombre,
        cantidad
    });

    // guardar
    localStorage.setItem("productos", JSON.stringify(productos));
    guardarCompras(compras);

    mostrarCompras();
    mostrarInventario();
    document.getElementById("cantidad").value = "";
document.getElementById("productoSelect").selectedIndex = 0;

}

// 📊 Mostrar compras
function mostrarCompras(){
    let compras = obtenerCompras();
    let tabla = document.getElementById("tablaCompras");

    tabla.innerHTML = "";

    compras.forEach(c => {
        tabla.innerHTML += `
            <tr>
                <td>${c.producto}</td>
                <td>${c.cantidad}</td>
            </tr>
        `;
    });
}

// 🚀 Inicializar
cargarProductos();
mostrarInventario();
mostrarCompras();