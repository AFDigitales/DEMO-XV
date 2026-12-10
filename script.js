import { guardarInvitado } from "./invitados-demo.js";

const EVENTO = {
  nombre: "Valeria Abril",

  fecha: "2027-09-18T17:00:00-06:00",
  anio: 2027,
  mes: 8,
  dia: 18,
  maxPases: 5
};

const fechaEvento = new Date(EVENTO.fecha);

// Activar soporte para animaciones CSS
document.documentElement.classList.add("js");

// =============================================
// 3. INICIAR INVITACIÓN
// =============================================

document.addEventListener("DOMContentLoaded", () => {

  // Obtener un elemento por ID
  const $ = id => document.getElementById(id);

  // Modificar textos del HTML
  function cambiarTexto(selector, texto) {
    const elemento = document.querySelector(selector);

    if (elemento) {
      elemento.textContent = texto;
    }
  }

  // ===========================================
  // 4. ACTUALIZAR NOMBRE Y FECHA
  // ===========================================

  const fechaTexto = "18 · SEPTIEMBRE · 2027";

  document.title =
    `Mis XV Años | ${EVENTO.nombre} · Demo`;

  cambiarTexto(
    ".splash-name",
    EVENTO.nombre
  );

  cambiarTexto(
    ".seal-initial",
    "VA"
  );

  cambiarTexto(
    ".splash-footer",
    fechaTexto
  );

  cambiarTexto(
    ".names",
    EVENTO.nombre
  );

  cambiarTexto(
    ".hero-date",
    fechaTexto
  );

  cambiarTexto(
    ".big-date",
    "18"
  );

  cambiarTexto(
    ".date-month",
    "SEPTIEMBRE"
  );

  cambiarTexto(
    ".gifts-signature",
    `Con cariño, ${EVENTO.nombre}`
  );

  cambiarTexto(
    ".farewell-overlay h2",
    EVENTO.nombre
  );

  cambiarTexto(
    ".vip-ticket h2",
    EVENTO.nombre
  );

  cambiarTexto(
    ".ticket-date",
    fechaTexto
  );

  // Actualizar día de la semana
  const diasSemanaCompletos = [
    "DOMINGO",
    "LUNES",
    "MARTES",
    "MIÉRCOLES",
    "JUEVES",
    "VIERNES",
    "SÁBADO"
  ];

  const diaSemana = new Date(
    EVENTO.anio,
    EVENTO.mes,
    EVENTO.dia
  ).getDay();

  const elementosFecha =
    document.querySelectorAll(
      ".date-display .date-side"
    );

  if (elementosFecha[0]) {
    elementosFecha[0].textContent =
      diasSemanaCompletos[diaSemana];
  }

  if (elementosFecha[1]) {
    elementosFecha[1].textContent =
      EVENTO.anio;
  }

  // ===========================================
  // 5. SOBRE INTERACTIVO
  // ===========================================

  const pantallaInicio = $("pantallaInicio");
  const btnAbrir = $("btnAbrir");
  const contenido = $("contenidoInvitacion");

  let invitacionAbierta = false;

  if (btnAbrir && pantallaInicio && contenido) {

    btnAbrir.addEventListener("click", () => {

      if (invitacionAbierta) return;

      invitacionAbierta = true;

      // Mostrar contenido detrás del sobre
      contenido.hidden = false;

      // Abrir las puertas
      pantallaInicio.classList.add("is-opening");

      // Reproducir música
      reproducirMusica();

      setTimeout(() => {

        pantallaInicio.hidden = true;

        document.body.classList.remove("locked");

        window.scrollTo({
          top: 0,
          behavior: "instant"
        });

        activarAnimaciones();

      }, 1300);

    });

  }

  // ===========================================
  // 6. MÚSICA DE FONDO
  // ===========================================

  const musica = $("musicaFondo");
  const btnAudio = $("btn-audio");

  function actualizarIconoMusica() {

    if (!musica || !btnAudio) return;

    const reproduciendo =
      !musica.paused && !musica.ended;

    btnAudio.innerHTML = reproduciendo
      ? '<i class="fa-solid fa-volume-high"></i>'
      : '<i class="fa-solid fa-volume-xmark"></i>';

    btnAudio.setAttribute(
      "aria-label",
      reproduciendo
        ? "Pausar música"
        : "Reproducir música"
    );
  }

  async function reproducirMusica() {

    if (!musica || !btnAudio) return;

    btnAudio.hidden = false;

    try {

      musica.volume = 0.55;

      await musica.play();

    } catch (error) {

      console.warn(
        "No se pudo reproducir la música:",
        error.message
      );

    }

    actualizarIconoMusica();
  }

  if (musica && btnAudio) {

    btnAudio.addEventListener(
      "click",
      async () => {

        if (musica.paused) {

          await reproducirMusica();

        } else {

          musica.pause();
          actualizarIconoMusica();

        }

      }
    );

    musica.addEventListener(
      "play",
      actualizarIconoMusica
    );

    musica.addEventListener(
      "pause",
      actualizarIconoMusica
    );

  }

  // ===========================================
  // 7. CUENTA REGRESIVA
  // ===========================================

  const dias = $("dias");
  const horas = $("horas");
  const minutos = $("minutos");
  const segundos = $("segundos");

  const countdownMessage =
    $("countdownMessage");

  function actualizarCuentaRegresiva() {

    if (
      !dias ||
      !horas ||
      !minutos ||
      !segundos
    ) return;

    const ahora = new Date();

    const diferencia =
      fechaEvento.getTime() - ahora.getTime();

    if (diferencia <= 0) {

      dias.textContent = "00";
      horas.textContent = "00";
      minutos.textContent = "00";
      segundos.textContent = "00";

      if (countdownMessage) {

        countdownMessage.textContent =
          "¡Llegó el día de mis XV años!";

      }

      return;
    }

    const totalSegundos =
      Math.floor(diferencia / 1000);

    const d =
      Math.floor(totalSegundos / 86400);

    const h =
      Math.floor(
        (totalSegundos % 86400) / 3600
      );

    const m =
      Math.floor(
        (totalSegundos % 3600) / 60
      );

    const s = totalSegundos % 60;

    dias.textContent =
      String(d).padStart(2, "0");

    horas.textContent =
      String(h).padStart(2, "0");

    minutos.textContent =
      String(m).padStart(2, "0");

    segundos.textContent =
      String(s).padStart(2, "0");

  }

  actualizarCuentaRegresiva();

  setInterval(
    actualizarCuentaRegresiva,
    1000
  );

  // ===========================================
  // 8. CALENDARIO AUTOMÁTICO
  // ===========================================

  const calendario = $("miniCalendar");

  const nombresDias = [
    "D", "L", "M", "M", "J", "V", "S"
  ];

  function generarCalendario() {

    if (!calendario) return;

    calendario.innerHTML = "";

    // Encabezados
    nombresDias.forEach(nombre => {

      const elemento =
        document.createElement("div");

      elemento.className = "cal-day-name";
      elemento.textContent = nombre;

      calendario.appendChild(elemento);

    });

    const primerDia = new Date(
      EVENTO.anio,
      EVENTO.mes,
      1
    ).getDay();

    const diasEnMes = new Date(
      EVENTO.anio,
      EVENTO.mes + 1,
      0
    ).getDate();

    const diasMesAnterior = new Date(
      EVENTO.anio,
      EVENTO.mes,
      0
    ).getDate();

    // Días del mes anterior
    for (
      let i = primerDia - 1;
      i >= 0;
      i--
    ) {

      const elemento =
        document.createElement("div");

      elemento.className =
        "cal-day text-muted";

      elemento.textContent =
        diasMesAnterior - i;

      calendario.appendChild(elemento);

    }

    // Días del mes del evento
    for (
      let dia = 1;
      dia <= diasEnMes;
      dia++
    ) {

      const elemento =
        document.createElement("div");

      elemento.className = "cal-day";
      elemento.textContent = dia;

      if (dia === EVENTO.dia) {

        elemento.classList.add("active");

        elemento.setAttribute(
          "aria-label",
          "Día de los XV años"
        );

      }

      calendario.appendChild(elemento);

    }

    // Completar la última semana
    const celdasActuales =
      primerDia + diasEnMes;

    const celdasRestantes =
      (7 - (celdasActuales % 7)) % 7;

    for (
      let dia = 1;
      dia <= celdasRestantes;
      dia++
    ) {

      const elemento =
        document.createElement("div");

      elemento.className =
        "cal-day text-muted";

      elemento.textContent = dia;

      calendario.appendChild(elemento);

    }

  }

  generarCalendario();

  // ===========================================
  // 9. CARRUSEL DE FOTOGRAFÍAS
  // ===========================================

  const carouselTrack = $("carouselTrack");
  const carouselViewport = $("carouselViewport");

  const slides = Array.from(
    document.querySelectorAll(
      ".carousel-slide"
    )
  );

  const btnPrev = $("carouselPrev");
  const btnNext = $("carouselNext");
  const dotsContainer = $("carouselDots");

  const carousel =
    document.querySelector(".carousel");

  let currentSlide = 0;
  let carouselInterval = null;

  const totalSlides = slides.length;

  function mostrarSlide(index) {

    if (
      !carouselTrack ||
      !dotsContainer ||
      totalSlides === 0
    ) return;

    currentSlide =
      (index + totalSlides) % totalSlides;

    carouselTrack.style.transform =
      `translateX(-${currentSlide * 100}%)`;

    const dots =
      dotsContainer.querySelectorAll(
        ".carousel-dot"
      );

    dots.forEach((dot, i) => {

      const activo =
        i === currentSlide;

      dot.classList.toggle(
        "active",
        activo
      );

      dot.setAttribute(
        "aria-current",
        activo ? "true" : "false"
      );

    });

  }

  function siguienteSlide() {
    mostrarSlide(currentSlide + 1);
  }

  function anteriorSlide() {
    mostrarSlide(currentSlide - 1);
  }

  function detenerCarrusel() {

    if (carouselInterval !== null) {

      clearInterval(carouselInterval);

      carouselInterval = null;

    }

  }

  function iniciarCarrusel() {

    detenerCarrusel();

    if (
      totalSlides <= 1 ||
      document.hidden ||
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) return;

    carouselInterval = setInterval(
      siguienteSlide,
      5000
    );

  }

  function reiniciarCarrusel() {
    iniciarCarrusel();
  }

  if (
    carouselTrack &&
    dotsContainer &&
    carousel
  ) {

    // Crear indicadores
    slides.forEach((slide, index) => {

      const dot =
        document.createElement("button");

      dot.type = "button";
      dot.className = "carousel-dot";

      dot.setAttribute(
        "aria-label",
        `Ver fotografía ${index + 1}`
      );

      dot.addEventListener("click", () => {

        mostrarSlide(index);
        reiniciarCarrusel();

      });

      dotsContainer.appendChild(dot);

    });

    // Fotografía anterior
    btnPrev?.addEventListener(
      "click",
      () => {

        anteriorSlide();
        reiniciarCarrusel();

      }
    );

    // Fotografía siguiente
    btnNext?.addEventListener(
      "click",
      () => {

        siguienteSlide();
        reiniciarCarrusel();

      }
    );

    // Pausar al pasar el cursor
    carousel.addEventListener(
      "mouseenter",
      detenerCarrusel
    );

    carousel.addEventListener(
      "mouseleave",
      iniciarCarrusel
    );

    carousel.addEventListener(
      "focusin",
      detenerCarrusel
    );

    carousel.addEventListener(
      "focusout",
      event => {

        if (
          !carousel.contains(
            event.relatedTarget
          )
        ) {
          iniciarCarrusel();
        }

      }
    );

    document.addEventListener(
      "visibilitychange",
      () => {

        if (document.hidden) {
          detenerCarrusel();
        } else {
          iniciarCarrusel();
        }

      }
    );

    // Deslizar imágenes en celular
    let touchStartX = 0;

    carouselViewport?.addEventListener(
      "touchstart",
      event => {

        touchStartX =
          event.changedTouches[0].screenX;

      },
      { passive: true }
    );

    carouselViewport?.addEventListener(
      "touchend",
      event => {

        const touchEndX =
          event.changedTouches[0].screenX;

        const diferencia =
          touchStartX - touchEndX;

        if (
          Math.abs(diferencia) > 50
        ) {

          if (diferencia > 0) {
            siguienteSlide();
          } else {
            anteriorSlide();
          }

          reiniciarCarrusel();

        }

      },
      { passive: true }
    );

    mostrarSlide(0);
    iniciarCarrusel();

  }

  // ===========================================
  // 10. ANIMACIONES AL HACER SCROLL
  // ===========================================

  function activarAnimaciones() {

    const elementos =
      document.querySelectorAll(".fade-in");

    if (
      !("IntersectionObserver" in window)
    ) {

      elementos.forEach(elemento => {
        elemento.classList.add("visible");
      });

      return;
    }

    const observer = new IntersectionObserver(
      (entries, observador) => {

        entries.forEach(entry => {

          if (entry.isIntersecting) {

            entry.target.classList.add(
              "visible"
            );

            observador.unobserve(
              entry.target
            );

          }

        });

      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -25px 0px"
      }
    );

    elementos.forEach(elemento => {
      observer.observe(elemento);
    });

  }

  // ===========================================
  // 11. REGISTRO DE INVITADOS
  // ===========================================

  const formulario =
    $("formularioRSVP");

  const nombreInput =
    $("nombreInvitado");

  const pasesInput =
    $("pasesAsistencia");

  const mensajeExito =
    $("mensajeExito");

  const qrContainer =
    $("paseQR");

  const nombrePase =
    $("nombrePase");

  const pasesAsignados =
    $("pasesAsignados");

  const estadoRSVP =
    $("estadoRSVP");

  let registroCompletado = false;

  if (
    formulario &&
    nombreInput &&
    pasesInput &&
    qrContainer &&
    mensajeExito
  ) {

    formulario.addEventListener(
      "submit",
      async event => {

        event.preventDefault();

        // Evitar doble registro
        if (registroCompletado || formulario.querySelector('button[type="submit"]').disabled) return;

        const nombre =
          nombreInput.value.trim();

        const pases =
          Number(pasesInput.value);

        // Validación
        if (
          nombre.length < 3 ||
          nombre.length > 80 ||
          !Number.isInteger(pases) ||
          pases < 1 ||
          pases > EVENTO.maxPases
        ) {

          estadoRSVP.textContent =
            "Revisa tu nombre y el número de personas.";

          return;
        }

        // Comprobar QR antes de guardar
        if (
          typeof QRCode === "undefined"
        ) {

          estadoRSVP.textContent =
            "No se pudo cargar el generador QR. Revisa tu conexión y actualiza la página.";

          console.error(
            "La librería QRCode no está disponible."
          );

          return;
        }

        const boton =
          formulario.querySelector(
            'button[type="submit"]'
          );

        if (boton) {
          boton.disabled = true;
        }

        estadoRSVP.textContent =
          "Registrando tu solicitud...";

        try {

          const { folio } = await guardarInvitado({
            nombre, pases, mesa: "", estado: "pendiente"
          });
          $("folioPase").textContent = folio;

          // Ya se guardó la solicitud.
          // No permitir un segundo registro.
          registroCompletado = true;

          // Actualizar el pase
          nombrePase.textContent = nombre;

          pasesAsignados.textContent =
            `Solicitud para ${pases} persona(s)`;

          const titulo =
            mensajeExito.querySelector("h3");

          const descripcion =
            mensajeExito.querySelector("p");

          if (titulo) {
            titulo.textContent =
              "¡SOLICITUD REGISTRADA!";
          }

          if (descripcion) {

            descripcion.textContent =
              "Tu pase de muestra está pendiente. Abre el panel de este navegador para aprobarlo y probar el ingreso.";

          }

          // Crear QR usando el mismo formato
          // que reconoce el panel de recepción.
          qrContainer.innerHTML = "";

          let qrGenerado = false;

          try {

            new QRCode(qrContainer, {
              text: `AFD-DEMO|${folio}`,
              width: 168,
              height: 168,
              colorDark: "#405643",
              colorLight: "#ffffff",
              correctLevel:
                QRCode.CorrectLevel.M
            });

            qrGenerado = true;

          } catch (errorQR) {

            console.error(
              "Error generando QR:",
              errorQR
            );

            // La solicitud ya existe.
            // Mostrar el folio para recuperarla.
            qrContainer.textContent =
              `Folio: ${folio}`;

          }

          // Mostrar pase
          mensajeExito.hidden = false;

          // Ocultar formulario para que
          // no vuelva a registrarse.
          formulario.hidden = true;

          if (qrGenerado) {

            estadoRSVP.textContent =
              "¡Solicitud registrada! Tu pase QR está listo para descargar.";

          } else {

            estadoRSVP.textContent =
              "Tu solicitud fue registrada, pero no se pudo dibujar el QR. Conserva el folio y solicita ayuda al organizador.";

          }

          mensajeExito.scrollIntoView({
            behavior: "smooth",
            block: "center"
          });

        } catch (error) {

          console.error(
            "ERROR AL REGISTRAR PASE:",
            {
              code: error.code,
              message: error.message,
              details: error.details,
              hint: error.hint
            }
          );

          // Mensaje seguro para invitados
          estadoRSVP.textContent =
            "No se pudo guardar el pase en este navegador. Comprueba que el almacenamiento del sitio esté habilitado.";

        } finally {

          if (boton) {
            boton.disabled = false;
          }

        }

      }
    );

  }

  // ===========================================
  // 12. DESCARGA DEL PASE QR
  // ===========================================

  const btnDescargar =
    $("btnDescargarPase");

  if (btnDescargar) {

    btnDescargar.addEventListener(
      "click",
      async () => {

        const tarjeta =
          $("tarjetaPaseVIP");

        if (!tarjeta) return;

        if (
          typeof html2canvas !== "function"
        ) {

          if (estadoRSVP) {
            estadoRSVP.textContent =
              "No se pudo cargar la herramienta de descarga.";
          }

          return;
        }

        btnDescargar.disabled = true;

        if (estadoRSVP) {
          estadoRSVP.textContent =
            "Preparando tu pase...";
        }

        try {

          // Esperar fuentes
          if (document.fonts?.ready) {
            await document.fonts.ready;
          }

          // Capturar tarjeta
          const canvas =
            await html2canvas(
              tarjeta,
              {
                scale: 2,
                useCORS: true,
                backgroundColor: "#fffdf8"
              }
            );

          // Convertir a imagen PNG
          const blob = await new Promise(
            (resolve, reject) => {

              canvas.toBlob(
                archivo => {

                  if (archivo) {
                    resolve(archivo);
                  } else {
                    reject(
                      new Error(
                        "No se pudo crear la imagen PNG."
                      )
                    );
                  }

                },
                "image/png"
              );

            }
          );

          const url =
            URL.createObjectURL(blob);

          const enlace =
            document.createElement("a");

          enlace.href = url;

          enlace.download =
            "Pase-XV-Valeria-Abril-Demo.png";

          document.body.appendChild(enlace);

          enlace.click();
          enlace.remove();

          if (estadoRSVP) {

            estadoRSVP.textContent =
              "¡Tu pase se descargó correctamente!";

          }

          // Liberar memoria
          setTimeout(() => {
            URL.revokeObjectURL(url);
          }, 3000);

        } catch (error) {

          console.error(
            "ERROR AL DESCARGAR:",
            error
          );

          if (estadoRSVP) {

            estadoRSVP.textContent =
              "No se pudo descargar el pase. Inténtalo nuevamente.";

          }

        } finally {

          btnDescargar.disabled = false;

        }

      }
    );

  }

});
// ==========================================
// AF DIGITALES
// FOTOGRAFÍAS QUE APARECEN AL DESLIZAR
// ==========================================

function animarFotografiasAF() {

  // Seleccionar todas las fotos interiores.
  // Excluimos la portada para conservar
  // su animación original.

  const fotos = document.querySelectorAll(
    ".photo-space img, " +
    ".carousel-slide img, " +
    ".between-family-photo img, " +
    ".farewell-section > img"
  );

  if (
    !("IntersectionObserver" in window) ||
    window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
  ) {
    return;
  }

  // Detectar cuándo una fotografía
  // entra en el área visible.

  const observadorFotosAF =
    new IntersectionObserver(
      (entradas, observador) => {

        entradas.forEach(entrada => {

          if (entrada.isIntersecting) {

            // Mostrar suavemente
            entrada.target.classList.add(
              "foto-visible-af"
            );

            // Ejecutar solo una vez
            observador.unobserve(
              entrada.target
            );

          }

        });

      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -8% 0px"
      }
    );

  fotos.forEach(foto => {

    foto.classList.add(
      "foto-aparece-af"
    );

    observadorFotosAF.observe(foto);

  });

}

// Iniciar después de cargar el HTML

if (document.readyState === "loading") {

  document.addEventListener(
    "DOMContentLoaded",
    animarFotografiasAF,
    { once: true }
  );

} else {

  animarFotografiasAF();

}
