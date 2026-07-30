// ====================== VARIABLES GLOBALES ======================
let productos = JSON.parse(localStorage.getItem("productos")) || [];
let clientes = JSON.parse(localStorage.getItem("clientes")) || [];
let ventas = JSON.parse(localStorage.getItem("ventas")) || [];
let pedidos = JSON.parse(localStorage.getItem("pedidosVentas")) || [];
let gastos = JSON.parse(localStorage.getItem("gastos")) || [];
let itemsPedidoActual = [];

// ====================== GUARDADO ======================
function guardarTodo(){
    try {
        localStorage.setItem("productos", JSON.stringify(productos));
        localStorage.setItem("clientes", JSON.stringify(clientes));
        localStorage.setItem("ventas", JSON.stringify(ventas));
        localStorage.setItem("pedidosVentas", JSON.stringify(pedidos));
        localStorage.setItem("gastos", JSON.stringify(gastos));
        return true;
    } catch (error) {
        console.error("Error guardar:", error);
        alert("Error al guardar los datos.");
        return false;
    }
}
// ====================== SINCRONIZAR PEDIDOS DEL CHECKOUT ======================
function sincronizarPedidos() {
    try {
        pedidos = JSON.parse(localStorage.getItem("pedidosVentas")) || [];
        cargarPedidos();
        actualizarDashboard();
        console.log("Pedidos sincronizados:", pedidos);
    } catch (error) {
        console.error("Error sincronizando pedidos:", error);
    }
}

window.addEventListener("storage", function(e) {
    if (e.key === "pedidosVentas") {
        sincronizarPedidos();
    }
});

window.addEventListener("focus", function() {
    sincronizarPedidos();
});

document.addEventListener("visibilitychange", function() {
    if (!document.hidden) {
        sincronizarPedidos();
    }
});
// ====================== INICIO ======================
document.addEventListener("DOMContentLoaded", () => {
    console.log("SISTEMA CARGADO CORRECTAMENTE");
    inicializarNavegacion();
    inicializarModales();
    inicializarPortalPagos();
    inicializarPedidoMultiple();
    cargarProductos();
    cargarClientes();
    sincronizarPedidos();
    cargarGastos();
    actualizarDashboard();
});
document.getElementById("filtroMesPedido")?.addEventListener("change", function(){
    cargarPedidos();
});

// ====================== NAVEGACIÓN ======================
function inicializarNavegacion() {
    document.querySelectorAll(".menu").forEach(menu => {
        menu.addEventListener("click", () => {
            document.querySelectorAll(".menu").forEach(b => b.classList.remove("activo"));
            document.querySelectorAll(".seccion").forEach(s => s.classList.remove("activa"));
            menu.classList.add("activo");
            const sec = menu.dataset.seccion;
            if(document.getElementById(sec)) document.getElementById(sec).classList.add("activa");
        });
    });
}

// ====================== MODALES ======================
function abrirModalPorId(id) {
    const m = document.getElementById(id);
    if(!m) return;
    m.style.display = "flex";
    setTimeout(() => m.classList.add("activo"), 10);
}
function cerrarModal(modal) {
    if(!modal) return;
    modal.classList.remove("activo");
    setTimeout(() => modal.style.display = "none", 200);
}
function inicializarModales() {
    document.getElementById("nuevoProducto")?.addEventListener("click", () => {
        document.getElementById("formProducto").reset();
        document.getElementById("productoId").value = "";
        abrirModalPorId("modalProducto");
    });
    document.getElementById("nuevoCliente")?.addEventListener("click", () => {
        document.getElementById("formCliente").reset();
        document.getElementById("clienteId").value = "";
        abrirModalPorId("modalCliente");
    });
    document.getElementById("btnAnadirPedido")?.addEventListener("click", () => {
        document.getElementById("formPedido").reset();
        document.getElementById("pedidoId").value = "";
        itemsPedidoActual = [];
        actualizarListaPedido();
        abrirModalPorId("modalPedido");
    });
    document.getElementById("registrarGasto")?.addEventListener("click", () => abrirModalPorId("modalGasto"));
    document.addEventListener("click", e => {
        if(e.target.matches(".cerrar")) cerrarModal(e.target.closest(".modal"));
        if(e.target.classList.contains("modal")) cerrarModal(e.target);
    });
    document.querySelectorAll('input[name="tipoCliente"]').forEach(rad => {
        rad.addEventListener("change", () => {
            document.getElementById("pedClienteRegistrado").style.display = rad.value === "registrado" ? "block" : "none";
            document.getElementById("pedClienteManual").style.display = rad.value === "manual" ? "block" : "none";
        });
    });
}

// ====================== PEDIDOS CON VARIOS PRODUCTOS ======================
function inicializarPedidoMultiple(){
    const selProd = document.getElementById("selProductoPedido");
    const selCli = document.getElementById("pedClienteRegistrado");
    if(selCli){
        selCli.innerHTML = `<option value="">Seleccionar cliente...</option>`;
        clientes.forEach(c => selCli.innerHTML += `<option value="${c.nombre}">${c.nombre}</option>`);
    }
    selProd?.addEventListener("change", () => {
        const idx = selProd.value;
        const selColor = document.getElementById("selColorPedido");
        const selTalla = document.getElementById("selTallaPedido");
        const stockTxt = document.getElementById("stockDispTxt");
        selColor.innerHTML = `<option value="">Seleccionar color</option>`;
        selTalla.innerHTML = `<option value="">Seleccionar talla</option>`;
        stockTxt.textContent = "0";
        if(idx === "") return;
        const prod = productos[idx];
        if(!prod) return;
        if(prod.colores){
            prod.colores.split(",").map(c => c.trim()).filter(c=>c).forEach(c => {
                selColor.innerHTML += `<option value="${c}">${c}</option>`;
            });
        }
        if(prod.tallas){
            prod.tallas.split(",").map(t => t.trim()).filter(t=>t).forEach(t => {
                selTalla.innerHTML += `<option value="${t}">${t}</option>`;
            });
        }
        stockTxt.textContent = prod.stock;
    });
    document.getElementById("btnAgregarProdPedido")?.addEventListener("click", () => {
        const idxProd = document.getElementById("selProductoPedido").value;
        const color = document.getElementById("selColorPedido").value;
        const talla = document.getElementById("selTallaPedido").value;
        const cant = parseInt(document.getElementById("selCantPedido").value) || 1;
        if(!idxProd || !color || !talla) return alert("Selecciona producto, color y talla.");
        const prod = productos[idxProd];
        if(cant > prod.stock) return alert(`Solo hay ${prod.stock} disponibles.`);
        itemsPedidoActual.push({
            indice: idxProd,
            nombre: prod.nombre,
            precio: prod.precio,
            color: color,
            talla: talla,
            cantidad: cant,
            subtotal: prod.precio * cant
        });
        actualizarListaPedido();
        document.getElementById("selProductoPedido").value = "";
        document.getElementById("selColorPedido").innerHTML = `<option value="">Primero elige producto</option>`;
        document.getElementById("selTallaPedido").innerHTML = `<option value="">Primero elige producto</option>`;
        document.getElementById("stockDispTxt").textContent = "0";
        document.getElementById("selCantPedido").value = 1;
    });
}

function actualizarListaPedido(){
    const lista = document.getElementById("listaProdSeleccionados");
    const subtotalElem = document.getElementById("subtotalPedido");
    const totalElem = document.getElementById("pedTotal");
    const costoEnvio = Number(document.getElementById("pedCostoEnvio")?.value) || 0;
    if(itemsPedidoActual.length === 0){
        lista.innerHTML = `<p style="color:#888;">Aún no has agregado productos.</p>`;
        subtotalElem.textContent = "0.00";
        totalElem.value = "0.00";
        return;
    }
    let suma = 0;
    lista.innerHTML = "";
    itemsPedidoActual.forEach((item, i) => {
        suma += item.subtotal;
        lista.innerHTML += `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:4px 0;border-bottom:1px solid #eee;">
            <div><strong>${item.nombre}</strong><br>${item.color} / ${item.talla} × ${item.cantidad}</div>
            <div style="text-align:right;">S/ ${item.subtotal.toFixed(2)} <button style="color:red;border:none;background:none;cursor:pointer;" onclick="quitarItemPedido(${i})">×</button></div>
        </div>`;
    });
    subtotalElem.textContent = suma.toFixed(2);
    totalElem.value = (suma + costoEnvio).toFixed(2);
}

window.quitarItemPedido = i => { itemsPedidoActual.splice(i,1); actualizarListaPedido(); };
document.getElementById("pedCostoEnvio")?.addEventListener("input", actualizarListaPedido);

// ====================== DASHBOARD ======================
function actualizarDashboard(){
    const productosDash = JSON.parse(localStorage.getItem('productos')) || [];
    const pedidosDash = JSON.parse(localStorage.getItem("pedidosVentas")) || [];
    document.getElementById("totalProductos").textContent = productosDash.length;
    document.getElementById("dashPendientes").textContent = pedidosDash.filter(p => p.estado === "Pendiente").length;
    document.getElementById("dashPorVerificar").textContent = pedidosDash.filter(p => p.estado === "Por verificar").length;
    document.getElementById("dashEnviados").textContent = pedidosDash.filter(p => ["En camino","Entregado"].includes(p.estado)).length;
    const totalIngresos = pedidosDash.reduce((sum, p) => sum + (p.estado === 'Entregado' ? p.total : 0), 0);
    document.getElementById("dashboardIngresos").textContent = `S/ ${totalIngresos.toFixed(2)}`;
    const stockBajo = document.getElementById('stockBajo');
    stockBajo.innerHTML = '';
    productosDash.filter(p => parseInt(p.stock) <= 5).forEach(p => {
        const fila = document.createElement('tr');
        fila.innerHTML = `<td>${p.nombre}</td><td>${p.stock}</td>`;
        stockBajo.appendChild(fila);
    });
}

// ====================== PRODUCTOS ======================
function cargarProductos(){
    const t = document.getElementById("tablaProductos");
    if(!t) return;
    t.innerHTML = "";
    productos.forEach((p,i) => {
        const img = p.imagen || 'data:image/gif;base64,R0lGODlhAQABAIAAAMLCwgAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==';
        t.innerHTML += `
        <tr>
            <td><img src="${img}" style="width:40px;height:40px;object-fit:cover;border-radius:4px;"></td>
            <td>${p.codigo||"-"}</td><td>${p.nombre}</td><td>${p.categoria}</td>
            <td>${p.colores||"-"}</td><td>${p.tallas||"-"}</td>
            <td>S/ ${Number(p.precio).toFixed(2)}</td><td>${p.stock}</td>
            <td>${p.stock>5?'<span class="badge verde">Disponible</span>':p.stock===0?'<span class="badge rojo">Agotado</span>':'<span class="badge amarillo">Stock Bajo</span>'}</td>
            <td>
                <button class="btn-icono btn-editar" onclick="editarProducto(${i})"><i class="fa-solid fa-pen"></i></button>
                <button class="btn-icono btn-eliminar" onclick="eliminarProducto(${i})"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>`;
    });
    const selProd = document.getElementById("selProductoPedido");
    if(selProd){
        selProd.innerHTML = `<option value="">Seleccionar producto...</option>`;
        productos.forEach((p,i) => selProd.innerHTML += `<option value="${i}">${p.nombre} - S/${Number(p.precio).toFixed(2)}</option>`);
    }
    actualizarDashboard();
}

window.editarProducto = function(i){
    const p = productos[i];
    document.getElementById("productoId").value = i;
    document.getElementById("nombreProducto").value = p.nombre;
    document.getElementById("codigoProducto").value = p.codigo||"";
    document.getElementById("precioProducto").value = p.precio;
    document.getElementById("stockProducto").value = p.stock;
    document.getElementById("categoriaProducto").value = p.categoria;
    document.getElementById("colorProducto").value = p.colores||"";
    document.getElementById("tallaProducto").value = p.tallas||"";
    abrirModalPorId("modalProducto");
};

window.eliminarProducto = function(i){
    if(confirm(`¿Eliminar "${productos[i].nombre}"?`)){
        productos.splice(i,1);
        guardarTodo();
        cargarProductos();
    }
};

document.getElementById("formProducto")?.addEventListener("submit", async e => {
    e.preventDefault();
    const id = document.getElementById("productoId").value;
    const inputImagen = document.getElementById("imagenProducto");
    let imagenGuardada = id ? productos[id]?.imagen : "";
    if(inputImagen.files.length > 0){
        const lector = new FileReader();
        imagenGuardada = await new Promise(res => {
            lector.onload = evt => res(evt.target.result);
            lector.readAsDataURL(inputImagen.files[0]);
        });
    }
    const prod = {
        nombre: document.getElementById("nombreProducto").value.trim(),
        codigo: document.getElementById("codigoProducto").value.trim(),
        precio: Number(document.getElementById("precioProducto").value),
        stock: Number(document.getElementById("stockProducto").value),
        categoria: document.getElementById("categoriaProducto").value,
        colores: document.getElementById("colorProducto").value.trim(),
        tallas: document.getElementById("tallaProducto").value.trim(),
        imagen: imagenGuardada
    };
    id==="" ? productos.push(prod) : productos[id] = prod;
    if(guardarTodo()) {
        cargarProductos();
        cerrarModal(document.getElementById("modalProducto"));
        e.target.reset();
        alert("Producto guardado correctamente.");
    }
});

// ====================== CLIENTES ======================
function cargarClientes(){
    const t = document.getElementById("tablaClientes");
    if(!t) return;
    t.innerHTML = "";
    clientes.forEach((c,i) => {
        t.innerHTML += `
        <tr>
            <td>${c.id}</td><td>${c.nombre}</td><td>${c.telefono||"-"}</td><td>${c.correo||"-"}</td>
            <td>${c.departamento||"-"}</td>
            <td><select onchange="cambiarEstadoCliente(${i},this.value)">
                <option value="Activo" ${c.estado==='Activo'?'selected':''}>Activo</option>
                <option value="Inactivo" ${c.estado==='Inactivo'?'selected':''}>Inactivo</option>
            </select></td>
            <td>
                <button class="btn-icono btn-editar" onclick="editarCliente(${i})"><i class="fa-solid fa-pen"></i></button>
                <button class="btn-icono btn-eliminar" onclick="eliminarCliente(${i})"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>`;
    });
}

window.editarCliente = function(i){
    const c = clientes[i];
    document.getElementById("clienteId").value = i;
    document.getElementById("clienteNombre").value = c.nombre;
    document.getElementById("clienteTelefono").value = c.telefono||"";
    document.getElementById("clienteCorreo").value = c.correo||"";
    document.getElementById("clienteDepartamento").value = c.departamento||"";
    document.getElementById("clienteEstado").value = c.estado||"Activo";
    abrirModalPorId("modalCliente");
};

window.cambiarEstadoCliente = (i,e) => { clientes[i].estado=e; guardarTodo(); };

window.eliminarCliente = function(i){
    if(confirm(`¿Eliminar cliente "${clientes[i].nombre}"?`)){
        clientes.splice(i,1);
        guardarTodo();
        cargarClientes();
    }
};

document.getElementById("formCliente")?.addEventListener("submit", e => {
    e.preventDefault();
    const id = document.getElementById("clienteId").value;
    const cli = {
        id: id ? clientes[id].id : `CLI-${String(clientes.length+1).padStart(4,'0')}`,
        nombre: document.getElementById("clienteNombre").value.trim(),
        telefono: document.getElementById("clienteTelefono").value.trim(),
        correo: document.getElementById("clienteCorreo").value.trim(),
        departamento: document.getElementById("clienteDepartamento").value.trim(),
        estado: document.getElementById("clienteEstado").value
    };
    id==="" ? clientes.push(cli) : clientes[id] = cli;
    if(guardarTodo()) { cargarClientes(); cerrarModal(document.getElementById("modalCliente")); e.target.reset(); alert("Cliente guardado."); }
});

// ====================== CARGAR PEDIDOS ======================
function cargarPedidos() {
    const cuerpo = document.getElementById('tablaPedidosVentas');
    if (!cuerpo) {
        console.warn("No existe tablaPedidosVentas");
        return;
    }
   cuerpo.innerHTML = '';

let pedidosFiltrados = [...pedidos];



const pedidosOrdenados = pedidosFiltrados.reverse();

pedidosOrdenados.forEach((ped) => {
        const indice = pedidos.indexOf(ped);
            const items = Array.isArray(ped.items) ? ped.items : [];
        const listaProds = items.length > 0
            ? items.map(p => `${p.nombre || 'Producto'} • ${p.color || 'Sin color'} • ${p.talla || 'Sin talla'} × ${Number(p.cantidad) || 1}`).join('<br>')
            : 'Sin productos registrados';
        const fila = document.createElement('tr');
fila.innerHTML = `
<td>
    <input type="checkbox" class="checkPedido" data-id="${ped.idPedido}">
</td>

<td>
${ped.fecha ? new Date(ped.fecha).toLocaleDateString('es-PE') : '-'}
</td>

<td>${ped.idPedido || '-'}</td>
            <td>${ped.cliente || 'Cliente sin nombre'}</td>
            <td>${listaProds}</td>
            <td><strong>S/ ${Number(ped.total || 0).toFixed(2)}</strong></td>
            <td>${ped.tipoEnvio || '-'}</td>
            <td>${ped.direccion || 'Sin dirección'}</td>
            <td>
                <select class="cambiarEstado" data-idx="${indice}">
                    <option value="Pendiente" ${ped.estado === 'Pendiente' ? 'selected' : ''}>Pendiente</option>
                    <option value="Por verificar" ${ped.estado === 'Por verificar' ? 'selected' : ''}>Por verificar</option>
                    <option value="Pago aprobado" ${ped.estado === 'Pago aprobado' ? 'selected' : ''}>Pago aprobado</option>
                    <option value="En camino" ${ped.estado === 'En camino' ? 'selected' : ''}>En camino</option>
                    <option value="Entregado" ${ped.estado === 'Entregado' ? 'selected' : ''}>Entregado</option>
                    <option value="Cancelado" ${ped.estado === 'Cancelado' ? 'selected' : ''}>Cancelado</option>
                </select>
            </td>
            <td>
                ${ped.comprobanteImagen
                    ? `<button class="btn-accion" onclick="verComprobante(${indice})" title="Ver comprobante"><i class="fa-solid fa-eye"></i></button>`
                    : `<button class="btn-accion" onclick="subirComprobante(${indice})" title="Subir comprobante"><i class="fa-solid fa-upload"></i></button>`
                }
            </td>
            <td>
                <button class="btn-accion" onclick="editarPedido(${indice})" title="Editar"><i class="fa-solid fa-pen-to-square"></i></button>
                <button class="btn-accion" onclick="generarBoucherPdf(${indice})" title="Generar PDF"><i class="fa-solid fa-file-pdf"></i></button>
                <button class="btn-accion" onclick="eliminarPedido(${indice})" title="Eliminar"><i class="fa-solid fa-trash"></i></button>
            </td>
        `;
        cuerpo.appendChild(fila);
    });
    document.querySelectorAll('.cambiarEstado').forEach(sel => {
        sel.onchange = function(e) {
            const indice = Number(this.dataset.idx);
            if (!pedidos[indice]) return;
            pedidos[indice].estado = e.target.value;
            guardarTodo();
            actualizarDashboard();
        };
    });
}

// ====================== ACCIONES DE COMPROBANTE ======================
window.subirComprobante = function(indice){
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async e => {
        const archivo = e.target.files[0];
        if(!archivo) return;
        const lector = new FileReader();
        lector.onload = res => {
            pedidos[indice].comprobanteImagen = res.target.result;
            guardarTodo();
            cargarPedidos();
            alert("Comprobante guardado correctamente ✅");
        };
        lector.readAsDataURL(archivo);
    };
    input.click();
};

window.verComprobante = function(indice){
    const img = pedidos[indice].comprobanteImagen;
    if(!img) return alert("No hay comprobante para mostrar.");
    const v = window.open("");
    v.document.write(`<html><body style="margin:0;display:flex;justify-content:center;background:#222;"><img src="${img}" style="max-width:100%;"></body></html>`);
    v.document.close();
};

window.generarBoucherPdf = function(indice) {
    const p = pedidos[indice];
    if(!p) return alert("Pedido no encontrado.");
    const fecha = p.fecha || new Date().toLocaleDateString('es-PE');
    const hora = new Date().toLocaleTimeString('es-PE', {hour:'2-digit', minute:'2-digit'});
    const detalleItems = p.items.map(i => `
        <div class="fila">
            <span>${i.nombre} • ${i.color || 'Sin color'} • ${i.talla || 'Sin talla'} × ${i.cantidad}</span>
            <span>S/ ${i.subtotal.toFixed(2)}</span>
        </div>`
    ).join("");
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <title>Comprobante ${p.idPedido}</title>
        <style>
            body{font-family:Arial,sans-serif;max-width:450px;margin:20px auto;padding:20px;border:1px solid #ccc;border-radius:12px;}
            h1{text-align:center;font-size:18px;text-transform:uppercase;}
            .fila{display:flex;justify-content:space-between;padding:6px 0;font-size:14px;}
            .total{font-weight:bold;font-size:15px;margin-top:8px;padding-top:8px;border-top:1px dashed #999;}
            .pie{margin-top:15px;text-align:center;font-size:12px;color:#555;}
        </style>
    </head>
    <body>
        <h1>COMPROBANTE DE PAGO</h1><hr>
        <div class="fila"><span>N° Pedido:</span><span>${p.idPedido}</span></div>
        <div class="fila"><span>Fecha:</span><span>${fecha} - ${hora}</span></div><hr>
        <div class="fila"><span>Cliente:</span><span>${p.cliente}</span></div>
        ${detalleItems}
        <div class="fila"><span>Entrega:</span><span>${p.tipoEnvio}</span></div>
        <div class="fila"><span>Dirección:</span><span>${p.direccion}</span></div>
        <div class="fila total"><span>TOTAL:</span><span>S/ ${Number(p.total).toFixed(2)}</span></div>
        <div class="pie">Gracias por su compra<br>LUNARA Tienda Virtual</div>
    </body>
    </html>`;
    const v = window.open("");
    v.document.write(html);
    v.document.close();
    setTimeout(()=>v.print(),400);
};

window.eliminarPedido = function(i){ 
    if(confirm("¿Eliminar este pedido?")){ 
        pedidos.splice(i,1); 
        guardarTodo(); 
        cargarPedidos(); 
    } 
};

// ====================== GUARDAR PEDIDO ======================
document.getElementById('formPedido')?.addEventListener('submit', function(e) {
    e.preventDefault();
    if (itemsPedidoActual.length === 0) {
        alert("Agrega al menos un producto.");
        return;
    }
    const indiceEditar = document.getElementById('pedidoId').value;
    const tipoCliente = document.querySelector('input[name="tipoCliente"]:checked')?.value || "manual";
    const nombreCliente = tipoCliente === "registrado"
        ? document.getElementById('pedClienteRegistrado').value
        : document.getElementById('pedClienteManual').value.trim() || "Cliente sin nombre";
    const nuevoPedido = {
        idPedido: document.getElementById('pedIdInput').value || `PED-${Date.now()}`,
        cliente: nombreCliente,
        items: [...itemsPedidoActual],
        total: Number(document.getElementById('pedTotal').value) || 0,
        tipoEnvio: document.getElementById('pedEnvio').value || "-",
        direccion: document.getElementById('pedDireccion').value || "-",
        transportista: document.getElementById('pedTransportista').value || "-",
        costoEnvio: Number(document.getElementById('pedCostoEnvio').value) || 0,
        estado: document.getElementById('pedEstado').value || "Pendiente",
fecha: new Date().toISOString(),        comprobanteImagen: null,
        estadoPago: "pendiente"
    };
    if (indiceEditar !== "") {
        pedidos[indiceEditar] = nuevoPedido;
    } else {
        pedidos.push(nuevoPedido);
    }
    if (guardarTodo()) {
        cargarPedidos();
        actualizarDashboard();
        cerrarModal(document.getElementById('modalPedido'));
        this.reset();
        itemsPedidoActual = [];
        actualizarListaPedido();
        alert("Pedido guardado correctamente ✅");
    }
});

// ====================== GASTOS ======================
function cargarGastos(){
    const t = document.getElementById("tablaGastos");
    if(!t) return;
    t.innerHTML = "";
    gastos.forEach((g,i) => {
        t.innerHTML += `
        <tr>
            <td>${g.fecha}</td><td>${g.categoria}</td><td>${g.tipo}</td>
            <td><strong>S/ ${Number(g.monto).toFixed(2)}</strong></td>
            <td>${g.observacion||"-"}</td>
            <td><button class="btn-icono btn-eliminar" onclick="eliminarGasto(${i})"><i class="fa-solid fa-trash"></i></button></td>
        </tr>`;
    });
    document.getElementById("egresosMes").textContent = `S/ ${gastos.reduce((s,g)=>s+Number(g.monto),0).toFixed(2)}`;
    actualizarDashboard();
}

window.eliminarGasto = function(i){ if(confirm("¿Eliminar gasto?")){ gastos.splice(i,1); guardarTodo(); cargarGastos(); } };

const tiposGasto = {
    "Mercadería":["Ropa","Accesorios"], "Envíos":["Delivery","Agencia"],
    "Empaque":["Bolsas","Etiquetas"], "Publicidad":["Redes","Anuncios"],
    "Servicios digitales":["Hosting","Dominio"], "Comisiones":["Plataformas","Medios de pago"],
    "Local":["Alquiler","Servicios"], "Equipamiento":["Muebles","PC"],
    "Personal":["Colaboradores"], "Mantenimiento":["Sitio","Equipos"],
    "Impuestos":["IGV","Otros"], "Proveedores":["Pagos a proveedores"],
    "Clientes":["Descuentos","Devoluciones"], "Administrativo":["Papelería","Trámites"],
    "Otros":["Varios"]
};

document.getElementById("categoriaGasto")?.addEventListener("change", function(){
    const t = document.getElementById("tipoGasto");
    t.innerHTML = `<option value="">Seleccionar</option>`;
    if(tiposGasto[this.value]) tiposGasto[this.value].forEach(x => t.innerHTML += `<option value="${x}">${x}</option>`);
});

document.getElementById("formGasto")?.addEventListener("submit", e => {
    e.preventDefault();
    gastos.push({
        fecha: new Date().toLocaleDateString('es-PE'),
        categoria: document.getElementById("categoriaGasto").value,
        tipo: document.getElementById("tipoGasto").value,
        monto: Number(document.getElementById("montoGasto").value),
        observacion: document.getElementById("observacionGasto")?.value || ""
    });
    if(guardarTodo()) { cargarGastos(); actualizarDashboard(); cerrarModal(document.getElementById("modalGasto")); e.target.reset(); alert("Gasto registrado."); }
});

// ====================== PORTAL Y PAGOS ======================
function inicializarPortalPagos() {
    document.getElementById("tabPortal")?.addEventListener("click", () => {
        document.getElementById("tabPortal").classList.add("activa");
        document.getElementById("tabPagos").classList.remove("activa");
        document.getElementById("contenidoPortal").style.display = "block";
        document.getElementById("contenidoPagos").style.display = "none";
    });
    document.getElementById("tabPagos")?.addEventListener("click", () => {
        document.getElementById("tabPagos").classList.add("activa");
        document.getElementById("tabPortal").classList.remove("activa");
        document.getElementById("contenidoPagos").style.display = "block";
        document.getElementById("contenidoPortal").style.display = "none";
    });

// ====================== GUARDAR PORTAL LUNARA (✅ CORREGIDO: SIN TEXTO POR DEFECTO) ======================
document.getElementById("guardarPortal")?.addEventListener("click", function () {
    const titulo = document.getElementById("tituloInicio")?.value.trim() || "";
    const subtitulo = document.getElementById("subtituloInicio")?.value.trim() || "";
    const descripcion = document.getElementById("descripcionInicio")?.value.trim() || "";
    const boton = document.getElementById("textoBotonHero")?.value.trim() || ""; // ✅ YA NO TIENE VALOR POR DEFECTO
    const imagenUrl = document.getElementById("imagenPortal")?.value.trim() || "";
    const imagenBase64 = document.getElementById("imagenPortalBase64")?.value || "";

    if (imagenBase64) {
        comprimirImagenPortal(imagenBase64, function(imagenComprimida) {
            guardarConfiguracionPortal({
                titulo,
                subtitulo,
                descripcion,
                boton,
                imagenUrl: imagenComprimida
            });
        });
    } else {
        guardarConfiguracionPortal({
            titulo,
            subtitulo,
            descripcion,
            boton,
            imagenUrl
        });
    }
});

// ====================== COMPRIMIR IMAGEN ======================
function comprimirImagenPortal(base64, callback) {
    const imagen = new Image();
    imagen.onload = function () {
        const MAX_ANCHO = 1200;
        const MAX_ALTO = 800;
        let ancho = imagen.width;
        let alto = imagen.height;
        if (ancho > MAX_ANCHO) {
            alto = alto * (MAX_ANCHO / ancho);
            ancho = MAX_ANCHO;
        }
        if (alto > MAX_ALTO) {
            ancho = ancho * (MAX_ALTO / alto);
            alto = MAX_ALTO;
        }
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(ancho);
        canvas.height = Math.round(alto);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(imagen, 0, 0, canvas.width, canvas.height);
        const imagenComprimida = canvas.toDataURL("image/jpeg", 0.70);
        callback(imagenComprimida);
    };
    imagen.onerror = function () {
        alert("No se pudo procesar la imagen.");
    };
    imagen.src = base64;
}

// ====================== GUARDAR CONFIGURACIÓN ======================
function guardarConfiguracionPortal(config) {
    try {
        localStorage.setItem("tiendaHero", JSON.stringify(config));
        alert("✅ Portal guardado correctamente.");
        console.log("Portal guardado:", config);
    } catch (error) {
        console.error("Error guardando Portal:", error);
        if (error.name === "QuotaExceededError") {
            alert("La imagen todavía es demasiado pesada. Prueba con una imagen más pequeña.");
        } else {
            alert("No se pudo guardar la configuración del Portal.");
        }
    }
}

// ====================== IMAGEN DEL PORTAL ======================
document.getElementById("imagenPortalFile")?.addEventListener("change", function (e) {
    const archivo = e.target.files[0];
    if (!archivo) return;
    if (!archivo.type.startsWith("image/")) {
        alert("Selecciona una imagen válida.");
        return;
    }
    const lector = new FileReader();
    lector.onload = function (evento) {
        const base64 = evento.target.result;
        const campoBase64 = document.getElementById("imagenPortalBase64");
        if (campoBase64) campoBase64.value = base64;
        const preview = document.getElementById("previewImagenPortal");
        const img = document.getElementById("imgPreview");
        if (img) img.src = base64;
        if (preview) preview.style.display = "block";
    };
    lector.readAsDataURL(archivo);
});

    // --- Guardar Métodos de Pago ---
    document.getElementById("guardarConfigPagos")?.addEventListener("click", () => {
        localStorage.setItem("metodosPago", JSON.stringify({
            yape: { activo: document.getElementById("yapeActivo").checked, titular: document.getElementById("yapeTitular").value, numero: document.getElementById("yapeNumero").value, qr: document.getElementById("yapeQr").value },
            plin: { activo: document.getElementById("plinActivo").checked, titular: document.getElementById("plinTitular").value, numero: document.getElementById("plinNumero").value, qr: document.getElementById("plinQr").value },
            bcp: { activo: document.getElementById("bcpActivo").checked, titular: document.getElementById("bcpTitular").value, numero: document.getElementById("bcpCuenta").value, cci: document.getElementById("bcpCci").value },
            bbva: { activo: document.getElementById("bbvaActivo").checked, titular: document.getElementById("bbvaTitular").value, numero: document.getElementById("bbvaCuenta").value, cci: document.getElementById("bbvaCci").value },
            interbank: { activo: document.getElementById("interbankActivo").checked, titular: document.getElementById("interbankTitular").value, numero: document.getElementById("interbankCuenta").value, cci: document.getElementById("interbankCci").value }
        }));
        alert("✅ Métodos de pago guardados correctamente.");
    });

    // --- Guardar Configuración General ---
    document.getElementById("guardarConfiguracion")?.addEventListener("click", () => {
        localStorage.setItem("adminConfig", JSON.stringify({
            nombre: document.getElementById("adminNombre").value,
            correo: document.getElementById("adminCorreo").value
        }));
        alert("✅ Configuración guardada correctamente.");
    });

    // --- Guardar Datos de Contacto ---
    document.getElementById("guardarContacto")?.addEventListener("click", () => {
        localStorage.setItem("datosContacto", JSON.stringify({
            whatsapp: document.getElementById("c_whatsapp").value,
            whatsapp_num: document.getElementById("c_whatsapp_num").value,
            instagram: document.getElementById("c_instagram").value,
            facebook: document.getElementById("c_facebook").value,
            tiktok: document.getElementById("c_tiktok").value,
            correo: document.getElementById("c_correo").value
        }));
        alert("✅ Datos de contacto guardados correctamente.");
    });
}

document.getElementById("eliminarSeleccionados")
?.addEventListener("click",()=>{


const seleccionados=[
...document.querySelectorAll(".checkPedido:checked")
]
.map(c=>c.dataset.id);



if(seleccionados.length===0){
alert("Selecciona pedidos para eliminar");
return;
}



if(confirm("¿Eliminar pedidos seleccionados?")){


pedidos = pedidos.filter(
p=>!seleccionados.includes(p.idPedido)
);


guardarTodo();
cargarPedidos();


}


});
