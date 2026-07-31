/*==================================================
            LUNARA - SCRIPT GENERAL FINAL
==================================================*/

let productoActual = {};

// ==========================================
// 1. COMPRA DIRECTA → VA AL CHECKOUT
// ==========================================
function comprar() {
    let talla = document.getElementById("talla")?.value || "N/A";
    let color = document.getElementById("color")?.value || "N/A";
    let cantidad = Number(document.getElementById("cantidad")?.value) || 1;

    sessionStorage.setItem("compraDirecta", JSON.stringify({
        nombre: productoActual.nombre,
        codigo: productoActual.codigo,
        precio: productoActual.precio,
        imagen: productoActual.imagen,
        color: color,
        talla: talla,
        cantidad: cantidad
    }));

    window.location.href = "checkout.html";
}

// ==========================================
// 2. LISTADO Y FILTRADO EN CATÁLOGO ✅ CORREGIDO
// ==========================================


// ✅ FUNCIÓN COMPLETA Y CORRECTA
function cargarProductos(categoria = null) {

    const todos = JSON.parse(localStorage.getItem("productos")) || [];

    const filtrados = categoria
        ? todos.filter(p => p.categoria === categoria)
        : todos;

    const contenedor = document.getElementById("listadoProductos");

    if (!contenedor) return;

    contenedor.innerHTML = "";

    if (filtrados.length === 0) {
        contenedor.innerHTML = `
            <p style="
                grid-column: 1 / -1;
                text-align: center;
                padding: 2rem;
                color: var(--texto-claro);
            ">
                No hay productos en esta categoría.
            </p>
        `;
        return;
    }

    filtrados.forEach(prod => {

        // Buscamos el índice REAL dentro de todos los productos
        const indiceReal = todos.indexOf(prod);

        contenedor.innerHTML += `
            <article class="producto-card">

                <div class="producto-imagen">
                    <img 
                        src="${prod.imagen || 'imagenes/producto-default.jpg'}"
                        alt="${prod.nombre || 'Producto LUNARA'}"
                        onerror="this.src='imagenes/producto-default.jpg'"
                    >
                </div>

                <div class="producto-info">

                    <div class="producto-categoria">
                        ${prod.categoria || "Producto"}
                    </div>

                    <h3 class="producto-nombre">
                        ${prod.nombre || "Producto LUNARA"}
                    </h3>

                    <div class="producto-precio">
                        S/ ${Number(prod.precio || 0).toFixed(2)}
                    </div>

                    <div class="producto-acciones">

                        <button
                            class="btn-ver-producto"
                            onclick="verProducto(${indiceReal})">
                            Ver
                        </button>

                        <button
                            class="btn-agregar-producto"
                            onclick="agregarProductoCatalogo(${indiceReal})">
                            Agregar
                        </button>

                    </div>

                </div>

            </article>
        `;
    });
}
// ==========================================
// 3. GESTIÓN DEL CARRITO
// ==========================================

function verProducto(index) {
    localStorage.setItem("productoSeleccionado", index);
    window.location.href = "producto.html";
}
// ✅ CÓDIGO CORREGIDO
function agregarProductoCatalogo(indice) {
    const productos = JSON.parse(localStorage.getItem("productos")) || [];
    const producto = productos[indice];

    if (!producto) {
        alert("No se encontró el producto.");
        return;
    }

    let carrito = JSON.parse(localStorage.getItem("carrito")) || [];
    const cantidad = 1;

    // Busca si ya existe el mismo producto con mismas características
    const existe = carrito.find(item =>
        item.codigo === producto.codigo &&
        item.color === "N/A" &&
        item.talla === "N/A"
    );

    if (existe) {
        existe.cantidad += cantidad;
        existe.seleccionado = true;
    } else {
        // Solo agrega si no existe
        carrito.push({
            nombre: producto.nombre,
            codigo: producto.codigo,
            precio: Number(producto.precio),
            imagen: producto.imagen,
            color: "N/A",
            talla: "N/A",
            cantidad: cantidad,
            seleccionado: true
        });
    }

    localStorage.setItem("carrito", JSON.stringify(carrito));
    actualizarContadorCarrito();
    alert("✅ Producto agregado al carrito.");
}

function agregarAlCarrito() {
    if (!productoActual.nombre) {
        alert("No se pudo identificar el producto.");
        return;
    }

    let color = document.getElementById("color")?.value || "N/A";
    let talla = document.getElementById("talla")?.value || "N/A";
    let cantidad = Number(document.getElementById("cantidad")?.value) || 1;

    let carrito = JSON.parse(localStorage.getItem("carrito")) || [];
    const existe = carrito.find(i => 
        i.codigo === productoActual.codigo && 
        i.color === color && 
        i.talla === talla
    );

 if (existe) {
    existe.cantidad += cantidad;
    existe.seleccionado = true;
}
carrito.push({
    nombre: productoActual.nombre,
    codigo: productoActual.codigo,
    precio: Number(productoActual.precio),
    imagen: productoActual.imagen,
    color: color,
    talla: talla,
    cantidad: cantidad,
    seleccionado: true
});

    localStorage.setItem("carrito", JSON.stringify(carrito));
    actualizarContadorCarrito();
    alert("✅ Producto agregado al carrito.");
}

function mostrarCarrito() {
    let carrito = JSON.parse(localStorage.getItem("carrito")) || [];
    const listaCarrito = document.getElementById("lista-carrito");
    if (!listaCarrito) return;

    // Marcar como seleccionados los productos antiguos
    carrito.forEach(producto => {
        if (producto.seleccionado === undefined) {
            producto.seleccionado = true;
        }
    });
    localStorage.setItem("carrito", JSON.stringify(carrito));

    listaCarrito.innerHTML = "";

    // ✅ AHÍ ESTÁ BIEN:
    if (carrito.length === 0) {
        listaCarrito.innerHTML = `
            <div class="carrito-vacio">
                <i class="fa-solid fa-bag-shopping"></i>
                <p>Tu carrito está vacío por ahora.<br>Explora nuestro catálogo y añade tus favoritos 🌸</p>
            </div>
        `;
        actualizarTotalesCarrito();
        return;
    }

    // ✅ AHORA SÍ DIBUJA LOS PRODUCTOS CUANDO EXISTEN
    carrito.forEach((producto, index) => {
        const cantidad = Number(producto.cantidad) || 1;
        const precio = Number(producto.precio) || 0;
        const subtotal = precio * cantidad;
        const marcado = producto.seleccionado !== false;

        listaCarrito.innerHTML += `
            <div class="producto-carrito ${marcado ? 'producto-seleccionado' : 'producto-no-seleccionado'}">
                <div class="selector-producto">
                    <input type="checkbox" class="checkbox-carrito" ${marcado ? 'checked' : ''} onchange="cambiarSeleccionCarrito(${index}, this.checked)">
                </div>
                <img src="${producto.imagen || 'imagenes/producto-default.jpg'}" alt="${producto.nombre}" onerror="this.src='imagenes/producto-default.jpg'">
                <div class="datos-carrito">
                    <h3>${producto.nombre}</h3>
                    <p>Código: ${producto.codigo || 'N/A'}</p>
                    <p>Color: ${producto.color || 'N/A'} | Talla: ${producto.talla || 'N/A'}</p>
                    <p>Cantidad: ${cantidad}</p>
                    <p><strong>S/ ${subtotal.toFixed(2)}</strong></p>
                    <button onclick="eliminarCarrito(${index})">Eliminar</button>
                </div>
            </div>
        `;
    });

    actualizarTotalesCarrito();
}
function cambiarSeleccionCarrito(index, seleccionado) {

let carrito = JSON.parse(localStorage.getItem("carrito")) || [];
    if (!carrito[index]) return;

    carrito[index].seleccionado = seleccionado;

    localStorage.setItem("carrito", JSON.stringify(carrito));

    mostrarCarrito();
    actualizarContadorCarrito();
}
function actualizarTotalesCarrito() {

    let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

    const seleccionados = carrito.filter(
        producto => producto.seleccionado !== false
    );

    let total = 0;

    seleccionados.forEach(producto => {
        const precio = Number(producto.precio) || 0;
        const cantidad = Number(producto.cantidad) || 1;

        total += precio * cantidad;
    });

    const totalElement = document.getElementById("total");

    if (totalElement) {
        totalElement.textContent = "S/ " + total.toFixed(2);
    }

    const resumen = document.getElementById("lista-resumen");

    if (resumen) {

        resumen.innerHTML = `
            <div class="fila-resumen">
                <span>Productos seleccionados</span>
                <span>${seleccionados.length}</span>
            </div>

            <div class="fila-resumen">
                <span>Subtotal</span>
                <span>S/ ${total.toFixed(2)}</span>
            </div>

            <div class="fila-resumen">
                <span>Envío</span>
                <span>—</span>
            </div>
        `;
    }
}

function eliminarCarrito(index) {
    let carrito = JSON.parse(localStorage.getItem("carrito")) || [];
    carrito.splice(index, 1);
    localStorage.setItem("carrito", JSON.stringify(carrito));
    mostrarCarrito();
    actualizarContadorCarrito();
}

function comprarCarrito() {

    let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

    const seleccionados = carrito.filter(
        producto => producto.seleccionado !== false
    );

    if (seleccionados.length === 0) {
        alert("Selecciona al menos un producto para continuar");
        return;
    }

    localStorage.setItem(
        "carritoCheckout",
        JSON.stringify(seleccionados)
    );

    window.location.href = "checkout.html";
}

function actualizarContadorCarrito() {
    let carrito = JSON.parse(localStorage.getItem("carrito")) || [];
    let contador = document.getElementById("contadorCarrito");
    if (contador) contador.textContent = carrito.length;
}

// ==========================================
// 4. NAVEGACIÓN Y FILTROS
// ==========================================
function irCategoria(categoria) {
    localStorage.setItem("categoriaSeleccionada", categoria);
    window.location.href = "catalogo.html";
}

function filtrarCategoria(categoria) {
    localStorage.setItem("categoriaSeleccionada", categoria);
    cargarProductos(categoria); // ✅ Ya no recarga página innecesariamente
}

function mostrarTodos() {
    localStorage.removeItem("categoriaSeleccionada");
    cargarProductos();
}

// ==========================================
// 5. CONTACTO
// ==========================================
function enviarWhatsApp() {
    const n = document.querySelector('input[placeholder="Nombre completo"]')?.value || "";
    const c = document.querySelector('input[placeholder="Correo electrónico"]')?.value || "";
    const a = document.querySelector('input[placeholder="Asunto"]')?.value || "";
    const m = document.querySelector('textarea')?.value || "";
    const texto = `Hola, soy ${n}.%0A%0ACorreo: ${c}%0AAsunto: ${a}%0A%0AMensaje:%0A${m}`;
    window.open(`https://wa.me/51938549752?text=${encodeURIComponent(texto)}`, "_blank");
}

// ==========================================
// 6. BÚSQUEDA
// ==========================================
let buscador = document.getElementById("busqueda");
if (buscador) {
    buscador.addEventListener("keypress", e => {
        if (e.key === "Enter" && buscador.value.trim()) {
            localStorage.setItem("busquedaProducto", buscador.value.trim());
            window.location.href = "catalogo.html";
        }
    });
}


// ==========================================
// 8. CONTACTOS EN FOOTER
// ==========================================
function cargarContactosFooter() {
    const wsp = localStorage.getItem("lunara_whatsapp") || "https://wa.me/51938549752";
    const wspInfo = localStorage.getItem("lunara_whatsapp_info") || "938549752";
    const ig = localStorage.getItem("lunara_instagram");
    const igInfo = localStorage.getItem("lunara_instagram_info");
    const fb = localStorage.getItem("lunara_facebook");
    const fbInfo = localStorage.getItem("lunara_facebook_info");
    const tk = localStorage.getItem("lunara_tiktok");
    const tkInfo = localStorage.getItem("lunara_tiktok_info");
    const gm = localStorage.getItem("lunara_correo");
    const gmInfo = localStorage.getItem("lunara_correo_info");

    if (document.getElementById("linkWhatsapp")) {
        document.getElementById("linkWhatsapp").href = wsp;
        document.getElementById("infoWhatsappFooter").textContent = wspInfo;
    }
    if (document.getElementById("linkInstagram")) {
        document.getElementById("linkInstagram").href = ig || "#";
        document.getElementById("infoInstagramFooter").textContent = igInfo || "";
    }
    if (document.getElementById("linkFacebook")) {
        document.getElementById("linkFacebook").href = fb || "#";
        document.getElementById("infoFacebookFooter").textContent = fbInfo || "";
    }
    if (document.getElementById("linkTikTok")) {
        document.getElementById("linkTikTok").href = tk || "#";
        document.getElementById("infoTikTokFooter").textContent = tkInfo || "";
    }
    if (document.getElementById("linkGmail")) {
        document.getElementById("linkGmail").href = gm ? `mailto:${gm}` : "#";
        document.getElementById("infoCorreoFooter").textContent = gmInfo || "";
    }
}

// ==========================================
// 9. REGISTRO DE CLIENTES
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
    const formReg = document.getElementById('formRegistroPublico');
    if (formReg) {
        formReg.addEventListener('submit', e => {
            e.preventDefault();

            const nuevoCliente = {
                id: 'CLI-' + Date.now().toString().slice(-5),
                nombre: document.getElementById('regNombre').value.trim(),
                telefono: document.getElementById('regTelefono').value.trim(),
                correo: document.getElementById('regCorreo').value.trim(),
                departamento: document.getElementById('regDepartamento')?.value.trim() || "",
                provincia: document.getElementById('regProvincia')?.value.trim() || "",
                distrito: document.getElementById('regDistrito')?.value.trim() || "",
                direccion: document.getElementById('regDireccion')?.value.trim() || "",
                aceptaPromociones: document.getElementById('regPromociones')?.checked || false,
                fechaRegistro: new Date().toLocaleDateString("es-PE"),
                estado: "Activo"
            };

            const lista = JSON.parse(localStorage.getItem('clientes')) || [];
            lista.push(nuevoCliente);
            localStorage.setItem('clientes', JSON.stringify(lista));

            alert('✅ ¡Registro exitoso! Ya eres parte de LUNARA.');
            document.getElementById('modalRegistro').style.display = 'none';
            formReg.reset();
            
            const btnReg = document.getElementById('btnAbrirRegistro');
            if (btnReg) btnReg.style.display = 'none';
        });
    }
});

// ==========================================
// INICIO GENERAL
// ==========================================
