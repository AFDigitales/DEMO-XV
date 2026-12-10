import {
  listarInvitados, buscarInvitado, guardarInvitado, aprobarSolicitud,
  eliminarSolicitud, registrarIngreso, alCambiarInvitados
} from "./invitados-demo.js";

const $ = id => document.getElementById(id);

let invitados = [];
let invitadoEditando = null;
let invitadoEscaneado = null;

let lectorQR = null;
let escaneando = false;
let procesandoQR = false;
let refrescoAutomatico = null;

// ==========================================
// FUNCIONES GENERALES
// ==========================================

function mensaje(id, texto = "", esError = false) {

  const elemento = $(id);
  if (!elemento) return;

  elemento.textContent = texto;
  elemento.classList.toggle("error", esError);

}

function dialogoAbrir(id) {

  if (!$(id).open) {
    $(id).showModal();
  }

}

function dialogoCerrar(id) {

  if ($(id).open) {
    $(id).close();
  }

}

function texto(valor, defecto = "Sin asignar") {

  return String(valor ?? "").trim() || defecto;

}

function normalizar(valor) {

  return String(valor ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

}

function extraerFolio(valor) {
  return String(valor ?? "").trim().toUpperCase()
    .match(/^(?:AFD-DEMO\|)?(DEMO-XV-[0-9A-F]{12})$/)?.[1] ?? null;
}

// Esta pantalla abre los datos de muestra del navegador.
const clavePanel = "AFDigitales-panel-demo:" + new URL(".", import.meta.url).pathname;

function mostrarLogin() {
  $("loginScreen").hidden = false;
  $("dashboard").hidden = true;
}

async function entrarAlPanel() {
  $("loginScreen").hidden = true;
  $("dashboard").hidden = false;
  clearInterval(refrescoAutomatico);
  await cargarInvitados();
  refrescoAutomatico = setInterval(() => {
    if (!document.hidden) cargarInvitados(true);
  }, 20000);
}

$("loginForm").addEventListener("submit", async event => {
  event.preventDefault();
  try { sessionStorage.setItem(clavePanel, "abierto"); } catch {}
  await entrarAlPanel();
});

$("btnLogout").addEventListener("click", async () => {
  clearInterval(refrescoAutomatico);
  await detenerCamara();
  try { sessionStorage.removeItem(clavePanel); } catch {}
  invitados = [];
  invitadoEscaneado = null;
  cambiarVista("tabla");
  mostrarLogin();
});

alCambiarInvitados(() => {
  if (!$("dashboard").hidden) cargarInvitados(true);
});

async function cargarInvitados(
  silencioso = false
) {

  if (!silencioso) {

    mensaje(
      "tablaMensaje",
      "Actualizando invitados..."
    );

  }

  try {

    invitados = await listarInvitados();

    actualizarEstadisticas();
    renderizarTabla();

    if (!silencioso) {
      mensaje("tablaMensaje");
    }

  } catch (error) {

    console.error(
      "Cargando invitados:",
      error
    );

    mensaje(
      "tablaMensaje",
      "No se pudo cargar la lista: " +
      error.message,
      true
    );

  }

}

$("btnActualizar").addEventListener(
  "click",
  () => cargarInvitados()
);

// ==========================================
// 3. ESTADÍSTICAS
// ==========================================

function actualizarEstadisticas() {

  const aprobados = invitados.filter(
    i => i.estado === "aprobado"
  );

  const pases = aprobados.reduce(
    (s, i) => s + i.pases,
    0
  );

  const ingresados = aprobados.reduce(
    (s, i) => s + i.ingresados,
    0
  );

  const restantes = Math.max(
    0,
    pases - ingresados
  );

  const porcentaje = pases
    ? Math.round(100 * ingresados / pases)
    : 0;

  $("totalRegistros").textContent =
    invitados.length;

  $("totalAsistentes").textContent =
    pases;

  $("totalIngresados").textContent =
    ingresados;

  $("totalPendientes").textContent =
    invitados.filter(
      i => i.estado === "pendiente"
    ).length;

  $("porcentajeAsistencia").textContent =
    `${porcentaje}%`;

  $("barraAsistencia").style.width =
    `${Math.min(100, porcentaje)}%`;

  $("textoIngresados").textContent =
    `${ingresados} ingresados`;

  $("textoRestantes").textContent =
    `${restantes} por ingresar`;

}

// ==========================================
// 4. TABLA DE INVITADOS
// ==========================================

function celda(valor) {

  const td = document.createElement("td");

  td.textContent = String(valor);

  return td;

}

function botonAccion(
  nombre,
  icono,
  accion,
  id,
  clase = "btn-secondary"
) {

  const btn = document.createElement("button");

  btn.type = "button";

  btn.className =
    `btn btn-small ${clase}`;

  btn.dataset.accion = accion;
  btn.dataset.id = id;

  const ico = document.createElement("i");

  ico.className =
    `fa-solid ${icono}`;

  const label = document.createElement("span");

  label.textContent = nombre;

  btn.append(ico, label);

  return btn;

}

function renderizarTabla() {

  const cuerpo = $("cuerpoTabla");

  cuerpo.replaceChildren();

  const busqueda = normalizar(
    $("buscarInvitado").value.trim()
  );

  const filtro =
    $("filtroEstado").value;

  const lista = invitados.filter(i => {

    const estadoCoincide =
      filtro === "todos" ||
      i.estado === filtro;

    const textoCoincide =
      [i.nombre, i.folio, i.mesa]
        .some(
          v => normalizar(v).includes(busqueda)
        );

    return estadoCoincide && textoCoincide;

  });

  if (!lista.length) {

    const tr = document.createElement("tr");

    const td = celda(
      "No se encontraron invitados."
    );

    td.colSpan = 6;
    td.className = "empty-row";

    tr.append(td);
    cuerpo.append(tr);

    return;
  }

  for (const i of lista) {

    const tr = document.createElement("tr");

    // Nombre y folio
    const nombreTd =
      document.createElement("td");

    const nombre =
      document.createElement("strong");

    nombre.className = "guest-name";
    nombre.textContent = i.nombre;

    const folio =
      document.createElement("small");

    folio.className = "guest-folio";
    folio.textContent = i.folio;

    nombreTd.append(nombre, folio);

    // Estado
    const estadoTd =
      document.createElement("td");

    const etiqueta =
      document.createElement("span");

    etiqueta.className =
      `status-badge status-${i.estado}`;

    const nombresEstado = {
      aprobado: "Aprobado",
      pendiente: "Pendiente",
      rechazado: "Rechazado"
    };

    etiqueta.textContent =
      nombresEstado[i.estado] || i.estado;

    estadoTd.append(etiqueta);

    // Acciones
    const botonesTd =
      document.createElement("td");

    const botones =
      document.createElement("div");

    botones.className = "actions-cell";

    botones.append(

      botonAccion(
        "QR",
        "fa-qrcode",
        "qr",
        i.id
      ),

      botonAccion(
        "Editar",
        "fa-pen",
        "editar",
        i.id
      ),

      botonAccion(
        "Eliminar",
        "fa-trash",
        "eliminar",
        i.id,
        "btn-delete"
      )

    );

    if (i.estado === "pendiente") {

      botones.append(
        botonAccion(
          "Aprobar",
          "fa-check",
          "aprobar",
          i.id,
          "btn-approve"
        )
      );

    }

    botonesTd.append(botones);

    tr.append(
      nombreTd,
      celda(i.pases),
      celda(texto(i.mesa)),
      estadoTd,
      celda(`${i.ingresados} / ${i.pases}`),
      botonesTd
    );

    cuerpo.append(tr);

  }

}

// ==========================================
// BUSCADOR Y FILTRO
// ==========================================

$("buscarInvitado").addEventListener(
  "input",
  renderizarTabla
);

$("filtroEstado").addEventListener(
  "change",
  renderizarTabla
);

// ==========================================
// 5. ACCIONES DE LA TABLA
// ==========================================

// CORRECCIÓN PRINCIPAL:
// Todas las acciones están dentro
// del mismo controlador de clics.

$("cuerpoTabla").addEventListener(
  "click",
  async event => {

    const boton = event.target.closest(
      "button[data-accion]"
    );

    if (!boton) return;

    const invitado = invitados.find(
      i => i.id === boton.dataset.id
    );

    if (!invitado) return;

    switch (boton.dataset.accion) {

      case "qr":

        mostrarQR(invitado);
        break;

      case "editar":

        abrirEditor(invitado);
        break;

      case "aprobar":

        await aprobarInvitado(invitado);
        break;

      case "eliminar":

        await eliminarInvitado(invitado);
        break;

    }

  }
);

// ==========================================
// 6. AGREGAR INVITADO
// ==========================================

$("btnNuevoInvitado").addEventListener(
  "click",
  () => {

    invitadoEditando = null;

    $("formInvitado").reset();

    $("editPases").value = 1;
    $("editEstado").value = "aprobado";

    $("tituloModalInvitado").textContent =
      "Agregar invitado";

    mensaje("modalInvitadoMensaje");

    dialogoAbrir("modalInvitado");

  }
);

// ==========================================
// EDITAR INVITADO
// ==========================================

function abrirEditor(i) {

  invitadoEditando = i.id;

  $("tituloModalInvitado").textContent =
    "Editar invitado";

  $("editNombre").value = i.nombre;
  $("editPases").value = i.pases;
  $("editMesa").value = i.mesa || "";
  $("editEstado").value = i.estado;

  mensaje("modalInvitadoMensaje");

  dialogoAbrir("modalInvitado");

}

$("cerrarModalInvitado").addEventListener(
  "click",
  () => dialogoCerrar("modalInvitado")
);

// ==========================================
// GUARDAR INVITADO
// ==========================================

$("formInvitado").addEventListener(
  "submit",
  async event => {

    event.preventDefault();

    const datos = {

      nombre: $("editNombre").value.trim(),

      pases: Number(
        $("editPases").value
      ),

      mesa: $("editMesa").value.trim(),

      estado: $("editEstado").value

    };

    const valido =
      datos.nombre.length >= 3 &&
      datos.nombre.length <= 80 &&
      Number.isInteger(datos.pases) &&
      datos.pases >= 1 &&
      datos.pases <= 5 &&
      datos.mesa.length <= 40 &&
      [
        "pendiente",
        "aprobado",
        "rechazado"
      ].includes(datos.estado);

    if (!valido) {

      mensaje(
        "modalInvitadoMensaje",
        "Revisa los datos del invitado.",
        true
      );

      return;
    }

    $("btnGuardarInvitado").disabled = true;

    try {

      await guardarInvitado(datos, invitadoEditando);

      dialogoCerrar("modalInvitado");

      await cargarInvitados();

    } catch (error) {

      console.error(
        "Guardar invitado:",
        error
      );

      mensaje(
        "modalInvitadoMensaje",
        "No se pudo guardar: " +
        error.message,
        true
      );

    } finally {

      $("btnGuardarInvitado").disabled = false;

    }

  }
);

// ==========================================
// 7. APROBAR INVITADO
// ==========================================

async function aprobarInvitado(i) {

  const confirmar = confirm(
    `¿Aprobar ${i.pases} pase(s) para ${i.nombre}?`
  );

  if (!confirmar) return;

  try {
    await aprobarSolicitud(i.folio);
    await cargarInvitados();
  } catch (error) {
    await cargarInvitados(true);
    mensaje("tablaMensaje", error.message, true);
  }
}

// ==========================================
// 8. ELIMINAR INVITADO
// ==========================================

async function eliminarInvitado(i) {

  // No borrar registros con ingresos
  if (i.ingresados > 0) {

    mensaje(
      "tablaMensaje",
      "No puedes eliminar un registro que ya tiene ingresos.",
      true
    );

    return;
  }

  const confirmar = confirm(
    `¿Eliminar definitivamente a ${i.nombre}?\n\n` +
    `Su código QR dejará de funcionar.`
  );

  if (!confirmar) return;

  mensaje(
    "tablaMensaje",
    "Eliminando registro..."
  );

  try {

    const data = await eliminarSolicitud(i.folio);

    await cargarInvitados(true);

    mensaje(
      "tablaMensaje",
      `Registro de ${data.nombre} eliminado correctamente.`
    );

  } catch (error) {

    console.error(
      "Eliminar invitado:",
      error
    );

    mensaje(
      "tablaMensaje",
      "No se pudo eliminar: " +
      error.message,
      true
    );

    await cargarInvitados(true);

  }

}

// ==========================================
// 9. GENERAR CÓDIGO QR
// ==========================================

function mostrarQR(i) {

  if (typeof QRCode === "undefined") {

    mensaje(
      "tablaMensaje",
      "No se cargó la librería de códigos QR.",
      true
    );

    return;
  }

  $("modalNombre").textContent = i.nombre;

  $("modalPases").textContent =
    `Acceso para ${i.pases} persona(s)`;

  $("modalMesa").textContent =
    texto(i.mesa, "Mesa por asignar");

  $("folioPanel").textContent = i.folio;
  const caja = $("qrcodeBox");

  caja.replaceChildren();

  new QRCode(caja, {

    text: `AFD-DEMO|${i.folio}`,

    width: 168,
    height: 168,

    colorDark: "#405643",
    colorLight: "#ffffff",

    correctLevel: QRCode.CorrectLevel.M

  });

  dialogoAbrir("qrModal");

}

$("cerrarQrModal").addEventListener(
  "click",
  () => dialogoCerrar("qrModal")
);

// ==========================================
// 10. DESCARGAR CÓDIGO QR
// ==========================================

$("btnDescargarQR").addEventListener(
  "click",
  async () => {

    if (
      typeof html2canvas !== "function"
    ) {

      alert(
        "No se cargó la librería para descargar imágenes."
      );

      return;
    }

    const boton = $("btnDescargarQR");

    boton.disabled = true;

    try {

      if (document.fonts?.ready) {
        await document.fonts.ready;
      }

      const canvas = await html2canvas(
        $("tarjetaQr"),
        {
          scale: 2,
          backgroundColor: "#fffdf8",
          useCORS: true
        }
      );

      const enlace =
        document.createElement("a");

      enlace.download =
        "Pase-XV-Valeria-Abril-Demo.png";

      enlace.href =
        canvas.toDataURL("image/png");

      document.body.append(enlace);

      enlace.click();
      enlace.remove();

    } catch (error) {

      console.error(
        "Descargar QR:",
        error
      );

      alert(
        "No se pudo descargar el pase."
      );

    } finally {

      boton.disabled = false;

    }

  }
);

// ==========================================
// 11. NAVEGACIÓN DEL PANEL
// ==========================================

function cambiarVista(nombre) {

  const tabla = nombre === "tabla";

  $("vistaTabla").hidden = !tabla;
  $("vistaEscaner").hidden = tabla;

  $("btnVerTabla").classList.toggle(
    "active",
    tabla
  );

  $("btnVerEscaner").classList.toggle(
    "active",
    !tabla
  );

  if (tabla) {
    detenerCamara();
  }

}

$("btnVerTabla").addEventListener(
  "click",
  () => cambiarVista("tabla")
);

$("btnVerEscaner").addEventListener(
  "click",
  () => cambiarVista("escaner")
);

// ==========================================
// 12. CÁMARA Y ESCÁNER QR
// ==========================================

async function iniciarCamara() {

  if (lectorQR || procesandoQR) return;

  if (
    typeof Html5Qrcode === "undefined"
  ) {

    mensaje(
      "scannerMensaje",
      "No se cargó la librería del escáner.",
      true
    );

    return;
  }

  if (!window.isSecureContext) {

    mensaje(
      "scannerMensaje",
      "La cámara necesita HTTPS o localhost.",
      true
    );

    return;
  }

  try {

    mensaje(
      "scannerMensaje",
      "Iniciando cámara..."
    );

    const lector =
      new Html5Qrcode("qr-reader");

    lectorQR = lector;

    await lector.start(

      {
        facingMode: "environment"
      },

      {
        fps: 10,
        qrbox: {
          width: 220,
          height: 220
        }
      },

      async contenido => {

        if (procesandoQR) return;

        procesandoQR = true;

        try {

          await detenerCamara();

          await buscarFolio(contenido);

        } finally {

          procesandoQR = false;

        }

      },

      () => {}

    );

    escaneando = true;

    mensaje(
      "scannerMensaje",
      "Cámara activa. Escanea un pase."
    );

  } catch (error) {

    console.error(
      "Cámara:",
      error
    );

    if (lectorQR) {

      try {
        lectorQR.clear();
      } catch (_) {}

    }

    lectorQR = null;
    escaneando = false;

    mensaje(
      "scannerMensaje",
      "No se pudo abrir la cámara: " +
      error.message,
      true
    );

  }

}

// ==========================================
// DETENER CÁMARA
// ==========================================

async function detenerCamara() {

  if (!lectorQR) return;

  const lector = lectorQR;

  lectorQR = null;

  try {

    if (lector.isScanning) {
      await lector.stop();
    }

    lector.clear();

  } catch (error) {

    console.warn(
      "Deteniendo escáner:",
      error
    );

  } finally {

    escaneando = false;

  }

}

$("btnIniciarScanner").addEventListener(
  "click",
  iniciarCamara
);

$("btnDetenerScanner").addEventListener(
  "click",
  async () => {

    await detenerCamara();

    mensaje(
      "scannerMensaje",
      "Cámara detenida."
    );

  }
);

// ==========================================
// 13. BÚSQUEDA MANUAL DE FOLIO
// ==========================================

$("formBusquedaFolio").addEventListener(
  "submit",
  async event => {

    event.preventDefault();

    await detenerCamara();

    await buscarFolio(
      $("folioManual").value.trim()
    );

  }
);

// ==========================================
// 14. VERIFICAR PASE EN LA DEMO
// ==========================================

async function buscarFolio(contenido) {

  invitadoEscaneado = null;

  const folio = extraerFolio(contenido);

  if (!folio) {

    errorEscaneo(
      "El código no contiene un folio válido."
    );

    return;
  }

  mensaje(
    "scannerMensaje",
    "Verificando pase..."
  );

  try {

    const data = await buscarInvitado(folio);

    if (!data) {

      errorEscaneo(
        "Este folio no está registrado en la demo de este navegador."
      );

      return;
    }

    invitadoEscaneado = data;

    mostrarResultado(data);

    mensaje(
      "scannerMensaje",
      "Pase consultado correctamente."
    );

  } catch (error) {

    console.error(
      "Consultar pase:",
      error
    );

    errorEscaneo(
      "No se pudo consultar el pase."
    );

  }

}

// ==========================================
// ERROR EN ESCANEO
// ==========================================

function errorEscaneo(descripcion) {

  invitadoEscaneado = null;

  $("resultadoEscaneo").hidden = true;
  $("scanPlaceholder").hidden = false;

  $("scanPlaceholder")
    .querySelector("h3")
    .textContent = "Pase no válido";

  $("scanPlaceholder")
    .querySelector("p")
    .textContent = descripcion;

  mensaje(
    "scannerMensaje",
    descripcion,
    true
  );

}

// ==========================================
// 15. MOSTRAR RESULTADO DEL ESCÁNER
// ==========================================

function mostrarResultado(i) {

  $("scanPlaceholder").hidden = true;
  $("resultadoEscaneo").hidden = false;

  $("nombreAcceso").textContent = i.nombre;
  $("pasesAcceso").textContent = i.pases;

  $("mesaAcceso").textContent =
    texto(i.mesa, "Por asignar");

  $("ingresadosAcceso").textContent =
    i.ingresados;

  const restantes = Math.max(
    0,
    i.pases - i.ingresados
  );

  $("restantesAcceso").textContent =
    restantes;

  const badge = $("scanBadge");
  const icono = $("statusIcon");

  badge.className = "status-badge";
  icono.className = "scan-status-icon";

  $("accionesAcceso").hidden = true;

  mensaje("resultadoMensaje");

  // Pase no autorizado
  if (i.estado !== "aprobado") {

    const pendiente =
      i.estado === "pendiente";

    badge.classList.add(
      pendiente
        ? "status-pendiente"
        : "status-rechazado"
    );

    badge.textContent = pendiente
      ? "PENDIENTE"
      : "NO AUTORIZADO";

    icono.classList.add(
      pendiente ? "warning" : "danger"
    );

    icono.innerHTML = pendiente
      ? '<i class="fa-solid fa-clock"></i>'
      : '<i class="fa-solid fa-xmark"></i>';

    mensaje(
      "resultadoMensaje",
      "Este pase no está autorizado.",
      true
    );

    return;
  }

  // Pase agotado
  if (!restantes) {

    badge.classList.add(
      "status-rechazado"
    );

    badge.textContent = "PASE AGOTADO";

    icono.classList.add("danger");

    icono.innerHTML =
      '<i class="fa-solid fa-ban"></i>';

    mensaje(
      "resultadoMensaje",
      "El pase ya no tiene entradas disponibles.",
      true
    );

    return;
  }

  // Pase autorizado
  badge.classList.add(
    "status-aprobado"
  );

  badge.textContent =
    "ACCESO AUTORIZADO";

  icono.innerHTML =
    '<i class="fa-solid fa-check"></i>';

  $("accionesAcceso").hidden = false;

  $("cantidadEntrada").value = 1;
  $("cantidadEntrada").max = restantes;

}

// ==========================================
// 16. CONFIRMAR INGRESO
// ==========================================

$("btnMarcarIngreso").addEventListener(
  "click",
  async () => {

    if (!invitadoEscaneado) return;

    const cantidad = Number(
      $("cantidadEntrada").value
    );

    const restantes =
      invitadoEscaneado.pases -
      invitadoEscaneado.ingresados;

    if (
      !Number.isInteger(cantidad) ||
      cantidad < 1 ||
      cantidad > restantes
    ) {

      mensaje(
        "resultadoMensaje",
        "La cantidad supera las entradas disponibles.",
        true
      );

      return;
    }

    const boton =
      $("btnMarcarIngreso");

    boton.disabled = true;

    const folio =
      invitadoEscaneado.folio;

    try {

      await registrarIngreso(folio, cantidad);

      await buscarFolio(
        `AFD-DEMO|${folio}`
      );

      await cargarInvitados(true);

      mensaje(
        "resultadoMensaje",
        "Ingreso de prueba registrado."
      );

    } catch (error) {

      console.error(
        "Registrar ingreso:",
        error
      );

      mensaje(
        "resultadoMensaje",
        "No se pudo registrar el ingreso: " +
        error.message,
        true
      );

    } finally {

      boton.disabled = false;

    }

  }
);

// ==========================================
// 17. PERSONALIZAR PANEL
// ==========================================

function personalizarPanel() {

  document.title =
    "Panel de prueba | XV Valeria Abril";

  const eventoNombre =
    document.querySelector(
      ".sidebar-event h2"
    );

  const eventoFecha =
    document.querySelector(
      ".sidebar-event p"
    );

  const nombrePase =
    document.querySelector(
      ".qr-ticket h2"
    );

  const fechaPase =
    document.querySelector(
      ".qr-ticket small"
    );

  if (eventoNombre) {

    eventoNombre.textContent =
      "XV Valeria Abril";

  }

  if (eventoFecha) {

    eventoFecha.textContent =
      "18 · Septiembre · 2027";

  }

  if (nombrePase) {

    nombrePase.textContent =
      "Valeria Abril";

  }

  if (fechaPase) {

    fechaPase.textContent =
      "18 · SEPTIEMBRE · 2027";

  }

}

// ==========================================
// 18. INICIAR PANEL
// ==========================================

personalizarPanel();
let reanudar = false;
try { reanudar = sessionStorage.getItem(clavePanel) === "abierto"; } catch {}
if (reanudar) entrarAlPanel();
else mostrarLogin();
