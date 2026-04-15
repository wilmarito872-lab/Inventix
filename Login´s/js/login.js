function login() {
    let username = document.getElementById("usuario").value;
    let password = document.getElementById("password").value;

    let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];

    let usuarioEncontrado = usuarios.find(u =>
        u.username === username && u.password === password
    );

    if (!usuarioEncontrado) {
        alert("Usuario o contraseña incorrectos");
        return;
    }

    // guardar sesión
    localStorage.setItem("usuario", JSON.stringify(usuarioEncontrado));

    // 🔥 REDIRECCIÓN POR ROL
    if (usuarioEncontrado.rol === "Admin") {
        window.location.href = "admin.html";
    } else if (usuarioEncontrado.rol === "Vendedor") {
        window.location.href = "vendedor.html";
    } else if (usuarioEncontrado.rol === "Almacenista") {
        window.location.href = "almacenista.html";
    }
}