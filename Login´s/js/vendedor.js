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

// 💰 Obtener ventas
function obtenerVentas(){
    return JSON.parse(localStorage.getItem("ventas")) || [];
}

// 💾 Guardar ventas
function guardarVentas(ventas){
    localStorage.setItem("ventas", JSON.stringify(ventas));
}

// 🔽 Cargar productos en select
function cargarProductos(){
    let productos = obtenerProductos();
    let select = document.getElementById("productoSelect");

    select.innerHTML = "";

    productos.forEach((p, index) => {
        select.innerHTML += `<option value="${index}">${p.nombre} - $${p.precio}</option>`;
    });
}

// 📋 Mostrar productos
function mostrarProductos(){
    let productos = obtenerProductos();
    let tabla = document.getElementById("tablaProductos");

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

// ➕ Registrar venta
function agregarVenta(){
    let productos = obtenerProductos();
    let ventas = obtenerVentas();

    let index = document.getElementById("productoSelect").value;
    let cantidad = document.getElementById("cantidad").value;

    if(cantidad === "" || cantidad <= 0){
        alert("Cantidad inválida");
        return;
    }

    let producto = productos[index];

    if(producto.stock < cantidad){
        alert("Stock insuficiente");
        return;
    }

    // disminuir stock
    producto.stock -= cantidad;

    let total = cantidad * producto.precio;

    ventas.push({
        producto: producto.nombre,
        cantidad,
        total
    });

    // guardar todo
    localStorage.setItem("productos", JSON.stringify(productos));
    guardarVentas(ventas);

    mostrarVentas();
    mostrarProductos();
    mostrarFactura(producto.nombre, cantidad, total);
    document.getElementById("cantidad").value = "";
}

// 📊 Mostrar ventas
function mostrarVentas(){
    let ventas = obtenerVentas();
    let tabla = document.getElementById("tablaVentas");

    tabla.innerHTML = "";

    ventas.forEach(v => {
        tabla.innerHTML += `
            <tr>
                <td>${v.producto}</td>
                <td>${v.cantidad}</td>
                <td>${v.total}</td>
            </tr>
        `;
    });
}

function mostrarFactura(producto, cantidad, total){

    document.getElementById("fProducto").innerText = producto;
    document.getElementById("fCantidad").innerText = cantidad;
    document.getElementById("fTotal").innerText = total;
    document.getElementById("fFecha").innerText = new Date().toLocaleString();

    document.getElementById("facturaModal").classList.remove("oculto");
}

function cerrarFactura(){
    document.getElementById("facturaModal").classList.add("oculto");
}

// 🚀 Inicializar
cargarProductos();
mostrarProductos();
mostrarVentas();