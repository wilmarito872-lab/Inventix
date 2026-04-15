let editandoIndex = null;
let proveedorEditandoIndex = null;
let detalleCompra = [];

// 🔓 Logout
function logout() {
    localStorage.removeItem("usuario");
    window.location.href = "../pages/login.html";
}

// 📌 Navegación
function mostrarSeccion(id) {
    let secciones = document.querySelectorAll('.seccion');
    secciones.forEach(sec => sec.classList.add('oculto'));

    document.getElementById(id).classList.remove('oculto');

    if (id === "perfil") {
        cargarPerfil();
    }

    if (id === "stocks") {
        mostrarStock();
    }

    if (id === "perfil") {
        cargarPerfil();
    }

    if (id === "nuevaCompra") {
        let compras = obtenerCompras();
        let codigo = "PO-" + String(compras.length + 1).padStart(4, "0");

        document.getElementById("codigoCompra").value = codigo;

        cargarProveedoresCompra();
        detalleCompra = [];
        document.getElementById("tablaDetalleCompra").innerHTML = "";
    }

    if (id === "recibidos") {
        mostrarRecibidos();
    }

    if (id === "nuevaDevolucion") {

        let devoluciones = JSON.parse(localStorage.getItem("devoluciones")) || [];

        let codigo = "R-" + String(devoluciones.length + 1).padStart(4, "0");

        document.getElementById("codigoDevolucion").value = codigo;

        cargarProveedoresDevolucion();
        cargarProductosDevolucion();

        detalleDevolucion = [];
        document.getElementById("tablaDevolucion").innerHTML = "";
        document.getElementById("totalDev").innerText = "0";
    }
}

// =======================
// 📦 PRODUCTOS
// =======================

function obtenerProductos() {
    return JSON.parse(localStorage.getItem("productos")) || [];
}

function guardarProductos(productos) {
    localStorage.setItem("productos", JSON.stringify(productos));
}



function mostrarProductos() {
    let productos = obtenerProductos();
    let tabla = document.getElementById("tablaProductos");

    if (!tabla) return;

    tabla.innerHTML = "";

    productos.forEach((p, index) => {

        let estadoClase = p.estado === "Activo"
            ? "estado-activo"
            : "estado-inactivo";

        tabla.innerHTML += `
<tr>
    <td>${index + 1}</td>
    <td>${p.fecha || ""}</td>
    <td>${p.nombre}</td>
    <td>${p.precio}</td>
    <td>${p.proveedor}</td>
    <td><span class="${estadoClase}">${p.estado}</span></td>
    <td>
        <select onchange="accionProducto(${index}, this)">
    <option value="">Acción</option>
    <option value="ver">Ver</option>
    <option value="editar">Editar</option>
    <option value="eliminar">Eliminar</option>
</select>
    </td>
</tr>
`;
    });
}

function eliminarProducto(index) {
    let productos = obtenerProductos();
    productos.splice(index, 1);
    guardarProductos(productos);
    mostrarProductos();
}





function accionProducto(index, select) {
    let accion = select.value;

    if (accion === "ver") {
        abrirModalVerProducto(index);
    }

    if (accion === "editar") {
        abrirModalEditarProducto(index);
    }

    if (accion === "eliminar") {
        let productos = obtenerProductos();
        productos.splice(index, 1);
        guardarProductos(productos);
        mostrarProductos();
    }

    select.value = "";
}

function filtrarProductos() {
    let filtro = document.getElementById("buscarProducto").value.toLowerCase();
    let productos = obtenerProductos();
    let tabla = document.getElementById("tablaProductos");

    tabla.innerHTML = "";

    let contador = 1;

    productos.forEach((p, index) => {
        if (
            p.nombre.toLowerCase().includes(filtro) ||
            p.proveedor.toLowerCase().includes(filtro)
        ) {
            let estadoClase = p.estado === "Activo" ? "estado-activo" : "estado-inactivo";

            tabla.innerHTML += `
<tr>
    <td>${contador}</td>
    <td>${p.fecha || ""}</td>
    <td>${p.nombre}</td>
    <td>${p.precio}</td>
    <td>${p.proveedor}</td>
    <td><span class="${estadoClase}">${p.estado}</span></td>
    <td>
        <select onchange="accionProducto(${index}, this)">
            <option value="">Acción</option>
            <option value="editar">Editar</option>
            <option value="estado">Cambiar estado</option>
            <option value="eliminar">Eliminar</option>
        </select>
    </td>
</tr>
`;
            contador++;
        }
    });
}

function abrirModalNuevoProducto() {
    document.getElementById("modalNuevoProducto").classList.remove("oculto");

    cargarProveedoresEnSelect();
}

function cerrarModalNuevoProducto() {
    document.getElementById("modalNuevoProducto").classList.add("oculto");
}

function guardarNuevoProducto() {
    let nombre = document.getElementById("nuevoProdNombre").value;
    let descripcion = document.getElementById("nuevoProdDescripcion")?.value || "";
    let precio = document.getElementById("nuevoProdPrecio").value;
    let proveedor = document.getElementById("nuevoProdProveedor").value;
    let estado = document.getElementById("nuevoProdEstado").value;

    if (!nombre || !precio || !proveedor) {
        alert("Completa los campos obligatorios");
        return;
    }

    let productos = obtenerProductos();

    productos.push({
        fecha: new Date().toLocaleString(),
        nombre,
        descripcion,
        precio,
        proveedor,
        estado
    });

    guardarProductos(productos);
    mostrarProductos();

    // 🔥 cerrar modal
    cerrarModalNuevoProducto();

    // 🔥 limpiar campos
    document.getElementById("nuevoProdNombre").value = "";
    document.getElementById("nuevoProdDescripcion").value = "";
    document.getElementById("nuevoProdPrecio").value = "";
    document.getElementById("nuevoProdProveedor").value = "";
}

function abrirModalVerProducto(index) {
    let p = obtenerProductos()[index];

    productoEditandoIndex = index;

    document.getElementById("tituloModalProducto").innerText = "Ver producto";

    document.getElementById("verProdNombre").value = p.nombre;
    document.getElementById("verProdDescripcion").value = p.descripcion || "";
    document.getElementById("verProdPrecio").value = p.precio;
    document.getElementById("verProdProveedor").value = p.proveedor;
    document.getElementById("verProdEstado").value = p.estado;

    bloquearInputsProducto(true);

    document.getElementById("btnGuardarProducto").style.display = "none";

    document.getElementById("modalVerProducto").classList.remove("oculto");
}

function abrirModalEditarProducto(index) {
    abrirModalVerProducto(index);

    document.getElementById("tituloModalProducto").innerText = "Editar producto";

    bloquearInputsProducto(false);

    document.getElementById("btnGuardarProducto").style.display = "inline-block";
}

function bloquearInputsProducto(bloquear) {
    ["verProdNombre", "verProdDescripcion", "verProdPrecio", "verProdProveedor", "verProdEstado"]
        .forEach(id => document.getElementById(id).disabled = bloquear);
}

function guardarEdicionProducto() {
    let productos = obtenerProductos();

    productos[productoEditandoIndex] = {
        ...productos[productoEditandoIndex],
        nombre: document.getElementById("verProdNombre").value,
        descripcion: document.getElementById("verProdDescripcion").value,
        precio: document.getElementById("verProdPrecio").value,
        proveedor: document.getElementById("verProdProveedor").value,
        estado: document.getElementById("verProdEstado").value
    };

    guardarProductos(productos);
    mostrarProductos();
    cerrarModalVerProducto();
}

function cerrarModalVerProducto() {
    document.getElementById("modalVerProducto").classList.add("oculto");
}

function cargarProveedoresEnSelect() {
    let proveedores = obtenerProveedores();
    let select = document.getElementById("nuevoProdProveedor");

    if (!select) return;

    select.innerHTML = '<option value="">Seleccione proveedor</option>';

    proveedores.forEach(p => {
        let disabled = p.estado !== "Activo" ? "disabled" : "";

        select.innerHTML += `
        <option value="${p.nombre}" ${disabled}>
            ${p.nombre} ${p.estado !== "Activo" ? "(Inactivo)" : ""}
        </option>
    `;
    });
}

let productoEditandoIndex = null;

// =======================
// 📊 DASHBOARD
// =======================

function cargarDashboard() {
    let productos = JSON.parse(localStorage.getItem("productos")) || [];
    let ventas = JSON.parse(localStorage.getItem("ventas")) || [];
    let compras = JSON.parse(localStorage.getItem("compras")) || [];

    let totalVentas = ventas.reduce((acc, v) => acc + parseFloat(v.total), 0);

    document.getElementById("totalVentas").innerText = "$" + totalVentas;
    document.getElementById("totalProductos").innerText = productos.length;
    document.getElementById("totalCompras").innerText = compras.length;
}

// =======================
// 📦 COMPRAS
// =======================

function obtenerCompras() {
    return JSON.parse(localStorage.getItem("compras")) || [];
}

function guardarCompras(data) {
    localStorage.setItem("compras", JSON.stringify(data));
}


function mostrarCompras() {
    let tabla = document.getElementById("tablaCompras");
    if (!tabla) return;

    let compras = obtenerCompras();
    tabla.innerHTML = "";

    compras.forEach((c, index) => {
        let claseEstado = c.estado === "Pendiente" ? "estado-pendiente" : "estado-recibido";

        tabla.innerHTML += `
        <tr>
            <td>${index + 1}</td>
            <td>${c.fecha}</td>
            <td>${c.codigo}</td>
            <td>${c.proveedor}</td>
            <td>${c.detalle ? c.detalle.length : 0}</td>
            <td><span class="${claseEstado}">${c.estado}</span></td>
            <td>
                <select onchange="accionCompra(${index}, this)">
                    <option value="">Acción</option>
                    <option value="recibir">Recibir</option>
                    <option value="ver">Ver</option>
                    <option value="eliminar">Eliminar</option>
                </select>
            </td>
        </tr>
        `;
    });
}

function accionCompra(index, select) {
    let accion = select.value;
    let compras = obtenerCompras();

    if (accion === "recibir") {

        if (compras[index].estado === "Recibido") {
            alert("Esta orden ya fue recibida");
            return;
        }

        compras[index].estado = "Recibido";

        // 🔥 GUARDAR EN RECIBIDOS
        let recibidos = obtenerRecibidos();

        recibidos.unshift({
            fecha: compras[index].fecha,
            codigo: compras[index].codigo,
            detalle: compras[index].detalle
        });

        guardarRecibidos(recibidos);

        // 🔥 ENVIAR A STOCK
        actualizarStockDesdeCompra(compras[index]);
    }

    if (accion === "ver") {
        console.log(compras[index]);
    }

    if (accion === "eliminar") {
        compras.splice(index, 1);
    }

    guardarCompras(compras);
    mostrarCompras();

    select.value = "";
}

function actualizarStockDesdeCompra(compra) {
    let productos = obtenerProductos();

    compra.detalle.forEach(item => {

        let producto = productos.find(p => p.nombre === item.producto);

        if (producto) {
            producto.stock = (producto.stock || 0) + item.cantidad;
        }

    });

    guardarProductos(productos);
}



// =======================
// 📦 PROVEEDORES (ARREGLADO)
// =======================

function obtenerProveedores() {
    return JSON.parse(localStorage.getItem("proveedores")) || [];
}

function guardarProveedores(data) {
    localStorage.setItem("proveedores", JSON.stringify(data));
}

function guardarProveedor() {

    let nombre = document.getElementById("provNombre").value;
    let direccion = document.getElementById("provDireccion").value;
    let contacto = document.getElementById("provContacto").value;
    let telefono = document.getElementById("provTelefono").value;
    let estado = document.getElementById("provEstado").value;

    if (!nombre || !contacto) return;

    let proveedores = obtenerProveedores();

    proveedores.push({
        fecha: new Date().toLocaleString(),
        nombre,
        direccion,
        contacto,
        telefono,
        estado
    });

    guardarProveedores(proveedores);

    cerrarModalProveedor();
    mostrarProveedores();

    // limpiar
    document.getElementById("provNombre").value = "";
    document.getElementById("provDireccion").value = "";
    document.getElementById("provContacto").value = "";
    document.getElementById("provTelefono").value = "";
}

function nuevoProveedor() {
    document.getElementById("modalProveedor").classList.remove("oculto");
}

function cerrarModalProveedor() {
    document.getElementById("modalProveedor").classList.add("oculto");
}

function mostrarProveedores() {
    let data = obtenerProveedores();
    let tabla = document.getElementById("tablaProveedores");
    if (!tabla) return;

    tabla.innerHTML = "";

    data.forEach((p, index) => {

        let claseEstado = p.estado === "Activo" ? "estado-activo" : "estado-inactivo";

        tabla.innerHTML += `
<tr>
    <td>${index + 1}</td>
    <td>${p.fecha}</td>
    <td>${p.nombre}</td>
    <td>${p.contacto}</td>
    <td><span class="${claseEstado}">${p.estado}</span></td>
    <td>
        <select onchange="accionProveedor(${index}, this.value, this)">
            <option value="">Acción</option>
            <option value="ver">Ver</option>
            <option value="editar">Editar</option>
            <option value="eliminar">Eliminar</option>
        </select>
    </td>
</tr>
`;
    });
}

function accionProveedor(index, accion, selectElement) {
    let proveedores = obtenerProveedores();

    if (accion === "eliminar") {
        proveedores.splice(index, 1);
        guardarProveedores(proveedores);
        mostrarProveedores();
    }

    if (accion === "editar") abrirModalEditarProveedor(index);
    if (accion === "ver") abrirModalVerProveedor(index);

    selectElement.value = "";
}

function filtrarProveedores() {
    let filtro = document.getElementById("buscarProveedor").value.toLowerCase();
    let proveedores = obtenerProveedores();
    let tabla = document.getElementById("tablaProveedores");

    if (filtro === "") {
        mostrarProveedores();
        return;
    }

    tabla.innerHTML = "";

    proveedores.forEach((p, index) => {
        if (
            p.nombre.toLowerCase().includes(filtro) ||
            p.contacto.toLowerCase().includes(filtro)
        ) {
            let claseEstado = p.estado === "Activo" ? "estado-activo" : "estado-inactivo";

            tabla.innerHTML += `
<tr>
    <td>${index + 1}</td>
    <td>${p.fecha}</td>
    <td>${p.nombre}</td>
    <td>${p.contacto}</td>
    <td><span class="${claseEstado}">${p.estado}</span></td>
    <td>
        <select onchange="accionProveedor(${index}, this.value, this)">
            <option value="">Acción</option>
            <option value="ver">Ver</option>
            <option value="editar">Editar</option>
            <option value="eliminar">Eliminar</option>
        </select>
    </td>
</tr>
`;
        }
    });
}

// =======================
// 🧩 MODALES
// =======================

function abrirModalVerProveedor(index) {
    let p = obtenerProveedores()[index];

    proveedorEditandoIndex = index;

    document.getElementById("tituloModalProveedor").innerText = "Ver proveedor";

    document.getElementById("verNombre").value = p.nombre;
    document.getElementById("verDireccion").value = p.direccion || "";
    document.getElementById("verContacto").value = p.contacto;
    document.getElementById("verTelefono").value = p.telefono || "";
    document.getElementById("verEstado").value = p.estado;

    bloquearInputsProveedor(true);

    document.getElementById("modalVerProveedor").classList.remove("oculto");

    document.getElementById("btnGuardarProveedor").style.display = "none";
}

function abrirModalEditarProveedor(index) {
    abrirModalVerProveedor(index);

    document.getElementById("tituloModalProveedor").innerText = "Editar proveedor";

    bloquearInputsProveedor(false);

    document.getElementById("btnGuardarProveedor").style.display = "inline-block";
}


function guardarEdicionProveedor() {
    let proveedores = obtenerProveedores();

    proveedores[proveedorEditandoIndex] = {
        ...proveedores[proveedorEditandoIndex],
        nombre: document.getElementById("verNombre").value,
        direccion: document.getElementById("verDireccion").value,
        contacto: document.getElementById("verContacto").value,
        telefono: document.getElementById("verTelefono").value,
        estado: document.getElementById("verEstado").value
    };

    guardarProveedores(proveedores);
    mostrarProveedores();
    cerrarModalVerProveedor();
}

function cerrarModalVerProveedor() {
    document.getElementById("modalVerProveedor").classList.add("oculto");
}

function bloquearInputsProveedor(bloquear) {
    ["verNombre", "verDireccion", "verContacto", "verTelefono", "verEstado"]
        .forEach(id => document.getElementById(id).disabled = bloquear);
}

// =======================
// 👤 MENU
// =======================

function toggleMenu() {
    document.getElementById("dropdown").classList.toggle("activo");
}

document.addEventListener("click", function (e) {
    const menu = document.getElementById("dropdown");
    const user = document.querySelector(".user-menu");

    if (!user.contains(e.target)) {
        menu.classList.remove("activo");
    }
});

// 🚀 INIT
mostrarProductos();
mostrarCompras();
mostrarProveedores();
cargarDashboard();

document.getElementById("buscarProveedor").addEventListener("keyup", filtrarProveedores);


// =======================
// 👤 USUARIOS (AISLADO)
// =======================

function obtenerUsuarios() {
    return JSON.parse(localStorage.getItem("usuarios")) || [];
}

function guardarUsuarios(data) {
    localStorage.setItem("usuarios", JSON.stringify(data));
}

function mostrarUsuarios() {
    let usuarios = obtenerUsuarios();
    let tabla = document.getElementById("tablaUsuarios");

    if (!tabla) return;

    let usuarioActual = JSON.parse(localStorage.getItem("usuario"));

    tabla.innerHTML = "";

    let contador = 1; // 🔥 contador real

    usuarios.forEach((u, index) => {

        // ❌ NO mostrar el usuario actual
        if (usuarioActual && u.username === usuarioActual.username) return;

        tabla.innerHTML += `
<tr>
    <td>${contador}</td>
    <td><img src="${u.avatar}" width="35" style="border-radius:50%"></td>
    <td>${u.nombre}</td>
    <td>${u.username}</td>
    <td>${u.rol}</td>
    <td>
        <select onchange="accionUsuario(${index}, this)">
            <option value="">Acción</option>
            <option value="editar">Editar</option>
            <option value="eliminar">Eliminar</option>
        </select>
    </td>
</tr>
`;

        contador++; // 🔥 incrementa SOLO cuando se muestra
    });
}

function nuevoUsuario() {
    let nombre = prompt("Nombre:");
    let apellido = prompt("Apellido:");
    let username = prompt("Usuario:");
    let password = prompt("Contraseña:");
    let rol = prompt("Tipo (Admin / Vendedor / Almacenista):");

    if (!nombre || !apellido || !username || !password || !rol) return;

    let usuarios = obtenerUsuarios();

    usuarios.push({
        nombre,
        apellido,
        username,
        password,
        rol,
        avatar: "https://i.imgur.com/6VBx3io.png"
    });

    guardarUsuarios(usuarios);
    mostrarUsuarios();
}

function accionUsuario(index, select) {
    let accion = select.value;
    let usuarios = obtenerUsuarios();

    if (accion === "editar") {
        abrirModalEditarUsuario(index);
    }

    if (accion === "eliminar") {
        usuarios.splice(index, 1);
        guardarUsuarios(usuarios);
        mostrarUsuarios();
    }

    select.value = "";
}

function filtrarUsuarios() {
    let input = document.getElementById("buscarUsuario");
    if (!input) return;

    let filtro = input.value.toLowerCase();
    let usuarios = obtenerUsuarios();
    let tabla = document.getElementById("tablaUsuarios");

    let usuarioActual = JSON.parse(localStorage.getItem("usuario"));

    tabla.innerHTML = "";

    let contador = 1;

    usuarios.forEach((u, index) => {

        // 🔥 NUNCA mostrar el admin actual (ni aunque lo busquen)
        if (usuarioActual && u.username === usuarioActual.username) return;

        if (u.nombre.toLowerCase().includes(filtro)) {

            tabla.innerHTML += `
<tr>
    <td>${contador}</td>
    <td><img src="${u.avatar}" width="35" style="border-radius:50%"></td>
    <td>${u.nombre}</td>
    <td>${u.username}</td>
    <td>${u.rol}</td>
    <td>
        <select onchange="accionUsuario(${index}, this)">
            <option value="">Acción</option>
            <option value="editar">Editar</option>
            <option value="eliminar">Eliminar</option>
        </select>
    </td>
</tr>
`;

            contador++;
        }
    });
}

mostrarUsuarios();

let usuarioEditandoIndex = null;

function abrirModalEditarUsuario(index) {
    let usuarios = obtenerUsuarios();
    let u = usuarios[index];

    usuarioEditandoIndex = index;

    document.getElementById("userNombre").value = u.nombre || "";
    document.getElementById("userApellido").value = u.apellido || "";
    document.getElementById("userUsername").value = u.username || "";
    document.getElementById("userPassword").value = u.password || "";
    document.getElementById("userRol").value = u.rol || "Vendedor";
    document.getElementById("userAvatar").value = u.avatar || "";

    document.getElementById("modalUsuario").classList.remove("oculto");
}

function cerrarModalUsuario() {
    document.getElementById("modalUsuario").classList.add("oculto");
}

function guardarEdicionUsuario() {
    let usuarios = obtenerUsuarios();

    usuarios[usuarioEditandoIndex] = {
        ...usuarios[usuarioEditandoIndex],
        nombre: document.getElementById("userNombre").value,
        apellido: document.getElementById("userApellido").value,
        username: document.getElementById("userUsername").value,
        password: document.getElementById("userPassword").value,
        rol: document.getElementById("userRol").value,
        avatar: document.getElementById("userAvatar").value
    };

    guardarUsuarios(usuarios);
    mostrarUsuarios();
    cerrarModalUsuario();
}


function abrirModalNuevoUsuario() {
    document.getElementById("modalNuevoUsuario").classList.remove("oculto");
}

function cerrarModalNuevoUsuario() {
    document.getElementById("modalNuevoUsuario").classList.add("oculto");
}

function guardarNuevoUsuario() {
    let nombre = document.getElementById("nuevoNombre").value;
    let apellido = document.getElementById("nuevoApellido").value;
    let username = document.getElementById("nuevoUsername").value;
    let password = document.getElementById("nuevoPassword").value;
    let rol = document.getElementById("nuevoRol").value;
    let avatar = document.getElementById("nuevoAvatar").value;

    if (!nombre || !apellido || !username || !password) {
        alert("Completa los campos obligatorios");
        return;
    }

    let usuarios = obtenerUsuarios();

    // 🔥 evitar usuarios duplicados
    let existe = usuarios.some(u => u.username === username);
    if (existe) {
        alert("El usuario ya existe");
        return;
    }

    usuarios.push({
        nombre,
        apellido,
        username,
        password,
        rol,
        avatar: avatar || "https://i.imgur.com/6VBx3io.png"
    });

    guardarUsuarios(usuarios);
    mostrarUsuarios();
    cerrarModalNuevoUsuario();

    // limpiar
    document.getElementById("nuevoNombre").value = "";
    document.getElementById("nuevoApellido").value = "";
    document.getElementById("nuevoUsername").value = "";
    document.getElementById("nuevoPassword").value = "";
    document.getElementById("nuevoAvatar").value = "";
}

function cargarPerfil() {
    let usuario = JSON.parse(localStorage.getItem("usuario"));

    if (!usuario) return;

    document.getElementById("perfilNombre").value = usuario.nombre || "";
    document.getElementById("perfilApellido").value = usuario.apellido || "";
    document.getElementById("perfilUsername").value = usuario.username || "";
    document.getElementById("perfilAvatar").value = usuario.avatar || "";

    document.getElementById("previewAvatar").src =
        usuario.avatar || "../assets/LogoSaaS.png";
}

function guardarPerfil() {
    let usuarios = obtenerUsuarios();
    let usuarioActual = JSON.parse(localStorage.getItem("usuario"));

    let index = usuarios.findIndex(u => u.username === usuarioActual.username);

    if (index === -1) return;

    let nuevaPassword = document.getElementById("perfilPassword").value;

    usuarios[index].nombre = document.getElementById("perfilNombre").value;
    usuarios[index].apellido = document.getElementById("perfilApellido").value;
    usuarios[index].username = document.getElementById("perfilUsername").value;
    usuarios[index].avatar = document.getElementById("perfilAvatar").value;

    if (nuevaPassword.trim() !== "") {
        usuarios[index].password = nuevaPassword;
    }

    guardarUsuarios(usuarios);

    // 🔥 ACTUALIZAR SESIÓN
    localStorage.setItem("usuario", JSON.stringify(usuarios[index]));

    // 🔥 ACTUALIZAR HEADER EN TIEMPO REAL
    cargarUsuarioHeader();

    alert("Perfil actualizado correctamente");

}
// actualizar nombre arriba
cargarUsuarioHeader();


document.getElementById("perfilAvatar").addEventListener("input", function () {
    document.getElementById("previewAvatar").src = this.value;
});

function cargarUsuarioHeader() {
    let usuario = JSON.parse(localStorage.getItem("usuario"));

    if (!usuario) return;

    let nombreCompleto = (usuario.nombre || "") + " " + (usuario.apellido || "");

    if (nombreCompleto.trim() === "") {
        nombreCompleto = usuario.username;
    }

    document.getElementById("nombreUsuario").innerText = nombreCompleto + " ▾";
}


function mostrarStock() {
    let productos = obtenerProductos();
    let tabla = document.getElementById("tablaStock");

    if (!tabla) return;

    tabla.innerHTML = "";

    let contador = 1;

    productos.forEach(p => {
        tabla.innerHTML += `
        <tr>
            <td>${contador}</td>
            <td>${p.nombre}</td>
            <td>${p.proveedor}</td>
            <td>${p.descripcion || "ninguna"}</td>
            <td>${p.stock || 0}</td>
        </tr>
        `;
        contador++;
    });
}

function filtrarStock() {
    let filtro = document.getElementById("buscarStock").value.toLowerCase();
    let productos = obtenerProductos();
    let tabla = document.getElementById("tablaStock");

    tabla.innerHTML = "";

    let contador = 1;

    productos.forEach(p => {

        if (
            p.nombre.toLowerCase().includes(filtro) ||
            p.proveedor.toLowerCase().includes(filtro)
        ) {
            tabla.innerHTML += `
            <tr>
                <td>${contador}</td>
                <td>${p.nombre}</td>
                <td>${p.proveedor}</td>
                <td>${p.descripcion || "ninguna"}</td>
                <td>${p.stock || 0}</td>
            </tr>
            `;
            contador++;
        }
    });
}


function cargarProveedoresCompra() {
    let proveedores = obtenerProveedores();
    let select = document.getElementById("selectProveedorCompra");

    select.innerHTML = `<option value="">Selecciona aquí</option>`;

    proveedores.forEach((p, index) => {
        if (p.estado === "Activo") {
            select.innerHTML += `<option value="${index}">${p.nombre}</option>`;
        }
    });
}

function cargarProductosPorProveedor() {
    let productos = obtenerProductos();
    let proveedorIndex = document.getElementById("selectProveedorCompra").value;
    let proveedor = obtenerProveedores()[proveedorIndex];

    let select = document.getElementById("selectProductoCompra");

    select.innerHTML = `<option value="">Selecciona producto</option>`;

    productos.forEach((p, index) => {
        if (p.proveedor === proveedor.nombre) {
            select.innerHTML += `<option value="${index}">${p.nombre}</option>`;
        }
    });
}

function agregarProductoCompra() {
    let productoIndex = document.getElementById("selectProductoCompra").value;
    let cantidad = document.getElementById("cantidadProducto").value;
    let unidad = document.getElementById("unidadProducto").value;

    if (!productoIndex || !cantidad || !unidad) return;

    let producto = obtenerProductos()[productoIndex];

    let item = {
        producto: producto.nombre,
        precio: parseFloat(producto.precio),
        cantidad: parseFloat(cantidad),
        unidad
    };

    detalleCompra.push(item);

    renderDetalleCompra();
}

function renderDetalleCompra() {
    let tabla = document.getElementById("tablaDetalleCompra");
    tabla.innerHTML = "";

    let subtotal = 0;

    detalleCompra.forEach((item, index) => {
        let total = item.precio * item.cantidad;
        subtotal += total;

        tabla.innerHTML += `
        <tr>
            <td><button onclick="eliminarItem(${index})">X</button></td>
            <td>${item.cantidad}</td>
            <td>${item.unidad}</td>
            <td>${item.producto}</td>
            <td>${item.precio}</td>
            <td>${total}</td>
        </tr>
        `;
    });

    document.getElementById("subTotal").innerText = subtotal;

    calcularTotal();
}

function eliminarItem(index) {
    detalleCompra.splice(index, 1);
    renderDetalleCompra();
}

function calcularTotal() {
    let subtotal = parseFloat(document.getElementById("subTotal").innerText) || 0;
    let descuento = parseFloat(document.getElementById("descuento").value) || 0;
    let impuesto = parseFloat(document.getElementById("impuesto").value) || 0;

    let total = subtotal;

    total -= subtotal * (descuento / 100);
    total += subtotal * (impuesto / 100);

    document.getElementById("totalFinal").innerText = total.toFixed(2);
}

function guardarOrden() {
    let compras = obtenerCompras();

    let proveedorIndex = document.getElementById("selectProveedorCompra").value;
    let proveedor = obtenerProveedores()[proveedorIndex];

    compras.unshift({
        fecha: new Date().toLocaleString(),
        codigo: document.getElementById("codigoCompra").value,
        proveedor: proveedor.nombre,
        detalle: detalleCompra,
        total: document.getElementById("totalFinal").innerText,
        estado: "Pendiente"
    });

    guardarCompras(compras);

    mostrarCompras(); // 🔥 primero actualiza tabla
    cancelarOrden();  // 🔥 luego cambia de vista
}

function cancelarOrden() {
    detalleCompra = [];
    document.getElementById("tablaDetalleCompra").innerHTML = "";

    mostrarSeccion('compras'); // 🔥 cambiar de vista correctamente
}

function obtenerRecibidos() {
    return JSON.parse(localStorage.getItem("recibidos")) || [];
}

function guardarRecibidos(data) {
    localStorage.setItem("recibidos", JSON.stringify(data));
}

function mostrarRecibidos() {
    let tabla = document.getElementById("tablaRecibidos");
    if (!tabla) return;

    let recibidos = obtenerRecibidos();

    tabla.innerHTML = "";

    recibidos.forEach((r, index) => {

        tabla.innerHTML += `
        <tr>
            <td>${index + 1}</td>
            <td>${r.fecha}</td>
            <td>${r.codigo}</td>
            <td>${r.detalle ? r.detalle.length : 0}</td>
            <td>
                <select>
                    <option>Acción</option>
                    <option>Ver</option>
                </select>
            </td>
        </tr>
        `;
    });
}

function obtenerDevoluciones() {
    return JSON.parse(localStorage.getItem("devoluciones")) || [];
}

function guardarDevoluciones(data) {
    localStorage.setItem("devoluciones", JSON.stringify(data));
}

function mostrarDevoluciones() {
    let tabla = document.getElementById("tablaDevoluciones");
    if (!tabla) return;

    let devoluciones = obtenerDevoluciones();

    tabla.innerHTML = "";

    devoluciones.forEach((d, index) => {
        tabla.innerHTML += `
        <tr>
            <td>${index + 1}</td>
            <td>${d.fecha}</td>
            <td>${d.codigo}</td>
            <td>${d.proveedor}</td>
            <td>${d.detalle ? d.detalle.length : 0}</td>
            <td>
                <select>
                    <option>Acción</option>
                    <option>Ver</option>
                </select>
            </td>
        </tr>
        `;
    });
}

function crearDevolucion(compra) {

    let devoluciones = obtenerDevoluciones();

    devoluciones.unshift({
        fecha: new Date().toLocaleString(),
        codigo: "R-" + String(devoluciones.length + 1).padStart(4, "0"),
        proveedor: compra.proveedor,
        detalle: compra.detalle
    });

    guardarDevoluciones(devoluciones);

    // 🔥 DESCONTAR STOCK
    let productos = obtenerProductos();

    compra.detalle.forEach(item => {
        let producto = productos.find(p => p.nombre === item.producto);

        if (producto) {
            producto.stock = (producto.stock || 0) - item.cantidad;

            // evitar negativos
            if (producto.stock < 0) producto.stock = 0;
        }
    });

    guardarProductos(productos);
}

let detalleDevolucion = [];

function agregarProductoDevolucion() {
    let productoIndex = document.getElementById("productoDev").value;
    let cantidad = document.getElementById("cantidadDev").value;
    let unidad = document.getElementById("unidadDev").value;

    if (!productoIndex || !cantidad || !unidad) return;

    let producto = obtenerProductos()[productoIndex];

    let item = {
        producto: producto.nombre,
        precio: parseFloat(producto.precio),
        cantidad: parseFloat(cantidad),
        unidad
    };

    detalleDevolucion.push(item);

    renderDevolucion();
}

function renderDevolucion() {
    let tabla = document.getElementById("tablaDevolucion");
    tabla.innerHTML = "";

    let total = 0;

    detalleDevolucion.forEach((item, index) => {
        let subtotal = item.precio * item.cantidad;
        total += subtotal;

        tabla.innerHTML += `
        <tr>
            <td><button onclick="eliminarDev(${index})">X</button></td>
            <td>${item.cantidad}</td>
            <td>${item.unidad}</td>
            <td>${item.producto}</td>
            <td>${item.precio}</td>
            <td>${subtotal}</td>
        </tr>
        `;
    });

    document.getElementById("totalDev").innerText = total.toFixed(2);
}

function eliminarDev(index) {
    detalleDevolucion.splice(index, 1);
    renderDevolucion();
}

function guardarDevolucion() {
    let devoluciones = obtenerDevoluciones();
    let productos = obtenerProductos();

    let proveedor = document.getElementById("proveedorDevolucion").value;

    if (!proveedor || detalleDevolucion.length === 0) {
        alert("Completa la devolución");
        return;
    }

    // 🔥 descontar stock
    detalleDevolucion.forEach(item => {
        let prod = productos.find(p => p.nombre === item.producto);

        if (prod) {
            prod.stock = (prod.stock || 0) - item.cantidad;

            if (prod.stock < 0) prod.stock = 0;
        }
    });

    guardarProductos(productos);

    // 🔥 guardar devolución
    devoluciones.unshift({
        fecha: new Date().toLocaleString(),
        codigo: document.getElementById("codigoDevolucion").value,
        proveedor: proveedor,
        detalle: detalleDevolucion
    });

    guardarDevoluciones(devoluciones);

    alert("Devolución guardada correctamente");

    // 🔥 actualizar tabla
    mostrarDevoluciones();

    // 🔥 limpiar
    cancelarDevolucion();

    // 🔥 volver a la tabla
    mostrarSeccion('devoluciones');
}

function cancelarDevolucion() {
    detalleDevolucion = [];
    document.getElementById("tablaDevolucion").innerHTML = "";
    document.getElementById("totalDev").innerText = "0";
}

function cargarProveedoresDevolucion() {
    let proveedores = obtenerProveedores();
    let select = document.getElementById("proveedorDevolucion");

    select.innerHTML = `<option value="">Selecciona proveedor</option>`;

    proveedores.forEach(p => {
        if (p.estado === "Activo") {
            select.innerHTML += `<option value="${p.nombre}">${p.nombre}</option>`;
        }
    });
}

function cargarProductosDevolucion() {
    let productos = obtenerProductos();
    let select = document.getElementById("productoDev");

    select.innerHTML = `<option value="">Selecciona producto</option>`;

    productos.forEach((p, index) => {
        select.innerHTML += `<option value="${index}">${p.nombre}</option>`;
    });
}

function filtrarProductosDevolucion() {
    let productos = obtenerProductos();
    let proveedor = document.getElementById("proveedorDevolucion").value;
    let select = document.getElementById("productoDev");

    select.innerHTML = `<option value="">Selecciona producto</option>`;

    productos.forEach((p, index) => {
        if (p.proveedor === proveedor) {
            select.innerHTML += `<option value="${index}">${p.nombre}</option>`;
        }
    });
}