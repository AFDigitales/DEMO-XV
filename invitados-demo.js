// Esta base pertenece a esta invitación de muestra y al navegador que la abre.
const ruta = new URL(".", import.meta.url).pathname;
const nombreBase = "AFDigitales-demo-xv-valeria-abril:" + ruta;
const tabla = "invitados";
const canal = "BroadcastChannel" in window ? new BroadcastChannel(nombreBase) : null;
let conexion;

function nuevoRegistro(datos, fecha = Date.now()) {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  const codigo = Array.from(bytes, n => n.toString(16).padStart(2, "0")).join("").toUpperCase();
  const folio = "DEMO-XV-" + codigo;
  return { ...datos, id: folio, folio, ingresados: 0, creado_en: new Date(fecha).toISOString() };
}

function abrirBase() {
  if (!conexion) {
    const intento = new Promise((resolver, rechazar) => {
      const apertura = indexedDB.open(nombreBase, 1);
      apertura.onupgradeneeded = () => {
        const registros = apertura.result.createObjectStore(tabla, { keyPath: "folio" });
        const ahora = Date.now();
        registros.add(nuevoRegistro({nombre: "Familia del Sol", pases: 3, mesa: "Mesa 3", estado: "aprobado"}, ahora - 3000));
        registros.add(nuevoRegistro({nombre: "Invitada de muestra", pases: 2, mesa: "", estado: "pendiente"}, ahora - 2000));
        registros.add(nuevoRegistro({nombre: "Familia del Río", pases: 4, mesa: "Mesa 5", estado: "aprobado"}, ahora - 1000));
      };
      apertura.onsuccess = () => {
        const db = apertura.result;
        db.onversionchange = () => { db.close(); conexion = undefined; };
        resolver(db);
      };
      apertura.onerror = () => rechazar(new Error("No se pudo abrir la base de prueba en este navegador."));
    });
    conexion = intento.catch(error => { conexion = undefined; throw error; });
  }
  return conexion;
}

function resultado(peticion) {
  return new Promise((resolver, rechazar) => {
    peticion.onsuccess = () => resolver(peticion.result);
    peticion.onerror = () => rechazar(peticion.error);
  });
}

async function transaccion(modo, operar) {
  const base = await abrirBase();
  const tx = base.transaction(tabla, modo);
  const fin = new Promise((resolver, rechazar) => {
    tx.oncomplete = resolver;
    tx.onabort = () => rechazar(tx.error || new Error("Se canceló el cambio de prueba."));
  });
  let valor;
  try {
    valor = await operar(tx.objectStore(tabla));
  } catch (error) {
    try { tx.abort(); } catch { /* La transacción ya terminó. */ }
    await fin.catch(() => {});
    throw error;
  }
  await fin;
  if (modo === "readwrite") canal?.postMessage("actualizado");
  return valor;
}

export function alCambiarInvitados(actualizar) {
  canal?.addEventListener("message", actualizar);
  window.addEventListener("focus", actualizar);
}

export async function listarInvitados() {
  const filas = await transaccion("readonly", tabla => resultado(tabla.getAll()));
  return filas.sort((a, b) => b.creado_en.localeCompare(a.creado_en));
}

export function buscarInvitado(folio) {
  return transaccion("readonly", tabla => resultado(tabla.get(folio)));
}

async function exigirInvitado(tabla, folio) {
  const actual = await resultado(tabla.get(folio));
  if (!actual) throw new Error("El pase ya no existe en esta demo.");
  return actual;
}

export function guardarInvitado(datos, folio = null) {
  const { nombre, pases, mesa, estado } = datos;
  if (typeof nombre !== "string" || nombre.trim().length < 3 || nombre.trim().length > 80 ||
      !Number.isInteger(pases) || pases < 1 || pases > 5 || typeof mesa !== "string" ||
      mesa.length > 40 || !["aprobado", "pendiente", "rechazado"].includes(estado)) {
    throw new Error("Revisa el nombre, los pases, la mesa y el estado.");
  }
  const cambios = { nombre: nombre.trim(), pases, mesa: mesa.trim(), estado };
  return transaccion("readwrite", async tabla => {
    if (!folio) {
      const nuevo = nuevoRegistro(cambios);
      await resultado(tabla.add(nuevo));
      return nuevo;
    }
    const actual = await exigirInvitado(tabla, folio);
    if (actual.ingresados > pases || (actual.ingresados > 0 && estado !== "aprobado")) {
      throw new Error("El pase debe cubrir las entradas ya registradas y seguir aprobado.");
    }
    const editado = { ...actual, ...cambios };
    await resultado(tabla.put(editado));
    return editado;
  });
}

export function aprobarSolicitud(folio) {
  return transaccion("readwrite", async tabla => {
    const actual = await exigirInvitado(tabla, folio);
    if (actual.estado !== "pendiente") throw new Error("Solo se puede aprobar una solicitud pendiente.");
    await resultado(tabla.put({ ...actual, estado: "aprobado" }));
  });
}

export function eliminarSolicitud(folio) {
  return transaccion("readwrite", async tabla => {
    const actual = await exigirInvitado(tabla, folio);
    if (actual.ingresados) throw new Error("Este pase ya tiene ingresos registrados.");
    await resultado(tabla.delete(folio));
    return actual;
  });
}

export function registrarIngreso(folio, cantidad) {
  return transaccion("readwrite", async tabla => {
    const actual = await exigirInvitado(tabla, folio);
    if (actual.estado !== "aprobado") throw new Error("El pase necesita aprobación.");
    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > actual.pases - actual.ingresados) {
      throw new Error("La cantidad supera las entradas disponibles.");
    }
    await resultado(tabla.put({ ...actual, ingresados: actual.ingresados + cantidad }));
  });
}
