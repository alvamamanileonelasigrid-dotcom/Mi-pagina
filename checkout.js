let carrito = [];

const compraDirecta = sessionStorage.getItem("compraDirecta");

if (compraDirecta) {

    try {
        carrito = [JSON.parse(compraDirecta)];
        sessionStorage.removeItem("compraDirecta");

    } catch {
        carrito = [];
    }

} else {

    try {
        carrito = JSON.parse(localStorage.getItem("carritoCheckout")) || [];

    } catch {
        carrito = [];
    }

}

let costoEnvioActual = 0.00;
const NUMERO_WHATSAPP = "51938549752";

// Cargar métodos de pago activos
function cargarMetodosPago() {
    const metodos = JSON.parse(localStorage.getItem("metodosPago")) || {};
    const contenedor = document.getElementById("listaMetodosPago");
    if (!contenedor) return;
    contenedor.innerHTML = "";

    Object.entries(metodos).forEach(([clave, datos]) => {
        if (!datos.activo) return;
        const nombre = clave.charAt(0).toUpperCase() + clave.slice(1);
        contenedor.innerHTML += `
            <label class="opcion-card">
                <input type="radio" name="metodoPago" value="${nombre}" onchange="cambiarPago()">
                <div><strong>${nombre}</strong></div>
            </label>
        `;
    });
}

// Mostrar datos del método elegido
function cambiarPago() {
    const radioPago = document.querySelector('input[name="metodoPago"]:checked');
    if (!radioPago) return;
    
    const metodo = radioPago.value;
    const clave = metodo.toLowerCase();
    const contenedor = document.getElementById("infoPagoDetalle");
    const bloqueQR = document.getElementById("bloqueQR");
    if (!contenedor) return;

    const datosPago = JSON.parse(localStorage.getItem("metodosPago")) || {};
    const datos = datosPago[clave] || {};

    contenedor.style.display = "block";

    if (clave === "yape" || clave === "plin") {
        contenedor.innerHTML = `
            <div class="info-banco">
                <p><strong>${metodo}</strong></p>
                <p>Número: ${datos.numero || "---"}</p>
                <p>Titular: ${datos.titular || "LUNARA"}</p>
            </div>
        `;
        if (bloqueQR) {
            bloqueQR.style.display = "block";
            const telQr = document.querySelector(".datos-qr p:nth-child(3)");
            if (telQr) telQr.textContent = `Teléfono: ${datos.numero || "---"}`;
        }
    } else {
        contenedor.innerHTML = `
            <div class="info-banco">
                <p><strong>Banco ${metodo}</strong></p>
                <p>Titular: ${datos.titular || "LUNARA"}</p>
                <p>Número de cuenta: ${datos.numero || "---"}</p>
                <p>Código CCI: ${datos.cci || "---"}</p>
            </div>
        `;
        if (bloqueQR) bloqueQR.style.display = "none";
    }
}

function obtenerDetalleEntrega() {
    const tipo = document.querySelector('input[name="tipoEnvio"]:checked')?.value || "No elegido";
    let detalle = `Tipo: ${tipo}`;
    if (tipo === "Delivery") {
        const dir = document.getElementById("envioDireccion")?.value.trim() || "Sin indicar";
        const ref = document.getElementById("envioReferencia")?.value.trim() || "Sin indicar";
        detalle += `\n- Dirección: ${dir}\n- Referencia: ${ref}`;
    } else if (tipo === "Agencia") {
        const age = document.getElementById("envioAgencia")?.value.trim() || "Sin indicar";
        const ciu = document.getElementById("envioDestino")?.value.trim() || "Sin indicar";
        detalle += `\n- Agencia: ${age}\n- Ciudad destino: ${ciu}`;
    } else if (tipo === "Punto de encuentro") {
        const lug = document.getElementById("envioPunto")?.value || "Sin indicar";
        detalle += `\n- Lugar: ${lug}`;
    }
    return detalle;
}

function formatearProductos() {
    let texto = "";
    carrito.forEach(item => {
        let linea = `- ${item.nombre}`;
        if (item.codigo) linea += ` | Código: ${item.codigo}`;
        if (item.color) linea += ` | Color: ${item.color}`;
        if (item.talla) linea += ` | Talla: ${item.talla}`;
        linea += ` | Cantidad: ${item.cantidad || 1} | S/ ${(Number(item.precio) * (item.cantidad || 1)).toFixed(2)}`;
        texto += linea + "\n";
    });
    return texto.trim();
}

function guardarPedidoSeguro(nuevoPedido) {
    const CLAVE = "pedidosVentas";

    try {
        let pedidos = JSON.parse(localStorage.getItem(CLAVE)) || [];

        // Evitar pedidos duplicados
        const existe = pedidos.some(
            p => p.idPedido === nuevoPedido.idPedido
        );

        if (!existe) {
            pedidos.push(nuevoPedido);
        }

        // Mantener solamente los últimos 50 pedidos
        if (pedidos.length > 50) {
            pedidos = pedidos.slice(-50);
        }

        localStorage.setItem(CLAVE, JSON.stringify(pedidos));

        console.log("PEDIDO GUARDADO CORRECTAMENTE:", nuevoPedido);

        return true;

    } catch (error) {
        console.error("Error guardando pedido:", error);
        return false;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    cargarMetodosPago();
    cargarResumenCarrito();

    const clientes = JSON.parse(localStorage.getItem("clientes")) || [];
    if (clientes.length > 0) {
        const ultimo = clientes[clientes.length - 1];
        document.getElementById("clienteNombre").value = ultimo.nombre || "";
        document.getElementById("clienteTelefono").value = ultimo.telefono || "";
        document.getElementById("clienteCorreo").value = ultimo.correo || "";
    }

    document.getElementById("formCheckout")?.addEventListener("submit", procesarPedido);

    document.getElementById("cerrarModalConsulta")?.addEventListener("click", () => {
        document.getElementById("modalConsulta").classList.remove("activo");
    });
    window.addEventListener("click", e => {
        if (e.target === document.getElementById("modalConsulta")) {
            document.getElementById("modalConsulta").classList.remove("activo");
        }
    });
});

function cargarResumenCarrito() {
    const contenedor = document.getElementById("listaProductosCheckout");
    if (!contenedor) return;
    if (carrito.length === 0) {
        contenedor.innerHTML = "<p style='text-align:center;color:#666;'>Tu carrito está vacío.</p>";
        document.getElementById("totalCheckout").textContent = "S/ 0.00";
        return;
    }
    contenedor.innerHTML = "";
    let subtotal = 0;
    carrito.forEach(item => {
        const totalItem = (Number(item.precio) || 0) * (Number(item.cantidad) || 1);
        subtotal += totalItem;
        contenedor.innerHTML += `
            <div class="item-carrito">
                <div class="item-info">
                    <strong>${item.nombre}</strong>
                    <span class="item-detalles">
                        ${item.codigo?`Código: ${item.codigo} | `:""}
                        ${item.color?`Color: ${item.color} | `:""}
                        ${item.talla?`Talla: ${item.talla} | `:""}
                        Cantidad: ${item.cantidad||1}
                    </span>
                </div>
                <span>S/ ${totalItem.toFixed(2)}</span>
            </div>
        `;
    });
    const totalFinal = subtotal + costoEnvioActual;
    document.getElementById("totalCheckout").textContent = `S/ ${totalFinal.toFixed(2)}`;
    document.getElementById("monto-qr").textContent = `S/ ${totalFinal.toFixed(2)}`;
}

function cambiarEnvio() {
    const sel = document.querySelector('input[name="tipoEnvio"]:checked');
    if (!sel) return;
    costoEnvioActual = Number(sel.dataset.costo) || 0;
    const extra = document.getElementById("datosEnvioExtra");
    extra.style.display = "block";
    if (sel.value === "Delivery") {
        extra.innerHTML = `
            <div class="form-group"><label>Dirección exacta *</label><input type="text" id="envioDireccion" required></div>
            <div class="form-group"><label>Referencia</label><input type="text" id="envioReferencia"></div>
            <div class="info-nota">El costo final se confirma al coordinar la entrega.</div>
        `;
    } else if (sel.value === "Agencia") {
        extra.innerHTML = `
            <div class="form-group"><label>Agencia de envío *</label><input type="text" id="envioAgencia" required></div>
            <div class="form-group"><label>Ciudad de destino *</label><input type="text" id="envioDestino" required></div>
        `;
    } else if (sel.value === "Punto de encuentro") {
        extra.innerHTML = `
            <div class="form-group"><label>Lugar acordado *</label><select id="envioPunto" required>
                <option value="">Seleccionar</option>
                <option>Plaza de Armas - 1:30 pm</option>
                <option>Colegio Padre Pérez de Guereñu</option>
                <option>Parque Lambramani</option>
            </select></div>
        `;
    }
    cargarResumenCarrito();
}

function abrirModalConsulta() {
    if (carrito.length === 0) return alert("Tu carrito está vacío.");
    document.getElementById("modalConsulta").classList.add("activo");
}

function enviarConsultaCheckout() {
    const duda = document.getElementById("textoConsultaCheckout").value.trim();
    if (!duda) return alert("Escribe tu consulta por favor.");
    const mensaje = `Hola LUNARA, tengo una duda sobre mi pedido.

- Nombre: ${document.getElementById("clienteNombre").value.trim() || "No indicado"}
- Teléfono: ${document.getElementById("clienteTelefono").value.trim() || "No indicado"}
- Total: ${document.getElementById("totalCheckout").textContent}
- Entrega:
${obtenerDetalleEntrega().replace(/^/gm, '  ')}
- Pago: ${document.querySelector('input[name="metodoPago"]:checked')?.value || "No elegido"}

Productos:
${formatearProductos()}

Consulta: ${duda}`;
    window.open(`https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(mensaje)}`);
    document.getElementById("modalConsulta").classList.remove("activo");
}

function procesarPedido(e) {
    e.preventDefault();
    if (carrito.length === 0) return alert("Carrito vacío.");
    if (!document.querySelector('input[name="tipoEnvio"]:checked')) return alert("Elige forma de entrega.");
    if (!document.querySelector('input[name="metodoPago"]:checked')) return alert("Elige método de pago.");

    const archivo = document.getElementById("comprobanteArchivo").files[0];
    if (!archivo) return alert("Adjunta comprobante.");
    if (archivo.size > 1048576) return alert("Imagen muy pesada (máx 1MB).");

    const numPed = `PED-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`;
    const subtotal = carrito.reduce((s,i) => s + ((Number(i.precio)||0)*(Number(i.cantidad)||1)), 0);
    const total = subtotal + costoEnvioActual;
    const detalleEntrega = obtenerDetalleEntrega();
    const listaProductos = formatearProductos();

    const lector = new FileReader();
    lector.onload = res => {
        const nuevoPedido = {
            idPedido: numPed,
            fecha: new Date().toLocaleDateString("es-PE"),
            cliente: document.getElementById("clienteNombre").value.trim(),
            telefono: document.getElementById("clienteTelefono").value.trim(),
            correo: document.getElementById("clienteCorreo").value.trim(),
            dni: document.getElementById("clienteDni").value.trim(),
            items: carrito.map(p => ({
                nombre: p.nombre,
                codigo: p.codigo || "",
                color: p.color || "",
                talla: p.talla || "",
                cantidad: p.cantidad || 1,
                precio: p.precio,
                subtotal: Number(p.precio) * (p.cantidad || 1)
            })),
            total: total,
            tipoEnvio: document.querySelector('input[name="tipoEnvio"]:checked').value,
            direccion: detalleEntrega,
            costoEnvio: costoEnvioActual,
            metodoPago: document.querySelector('input[name="metodoPago"]:checked').value,
            comprobanteImagen: res.target.result,
            estado: "Pendiente"
        };

        // ✅ AQUÍ VA EL CAMBIO FINAL
        guardarPedidoSeguro(nuevoPedido);
        localStorage.removeItem("carritoCheckout");

        document.getElementById("vistaCheckout").style.display = "none";
        document.getElementById("vistaExito").style.display = "block";
        document.getElementById("lblIdPedido").textContent = numPed;
        document.getElementById("lblCliente").textContent = nuevoPedido.cliente;
        document.getElementById("lblTotal").textContent = `S/ ${total.toFixed(2)}`;
        document.getElementById("lblMetodoPago").textContent = nuevoPedido.metodoPago;

        const textoWs = `Hola LUNARA. Les comunico que he realizado mi pedido.

Número de pedido: ${numPed}
Cliente: ${nuevoPedido.cliente}
Total: S/ ${total.toFixed(2)}
Entrega:
${detalleEntrega.replace(/^/gm, '  ')}
Pago: ${nuevoPedido.metodoPago}

Productos:
${listaProductos}

Ya adjunté mi comprobante. Quedo atento. Saludos.`;
        document.getElementById("btnEnviarWs").href = `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(textoWs)}`;
    };
    lector.readAsDataURL(archivo);
}