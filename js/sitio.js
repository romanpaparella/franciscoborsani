/* Arma las páginas a partir de contenido.js (textos) y datos/obras.json (fotos).
   obras.json sale de la planilla: se actualiza con no-subir/sincronizar.py. */
const pagina = document.body.dataset.pagina;
const main = document.querySelector("main");
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
const anioActual = new Date().getFullYear();

/* ---------- piezas ---------- */
const NAV = [
  ["inicio", "inicio.html", "Inicio"],
  ["info", "info.html", "Biografía"],
  ["contacto", "contacto.html", "Contacto"],
];
const redes = (campo) =>
  SITIO.redes.map((r) => `<a class="enlace" href="${esc(r.url)}" aria-label="${esc(r.nombre)}">${esc(r[campo])}</a>`).join("");

const portadaNombre = () => `
  <header class="tapa">
    <a class="nombre" href="inicio.html">${esc(SITIO.nombre)}</a>
    <p class="ubicacion">${esc(SITIO.ubicacion)}</p>
  </header>`;

const nav = () => `
  <nav class="nav" aria-label="Principal">
    <div class="nav-links">${NAV.map(([id, url, t]) => {
      return `<a class="enlace" href="${url}"${id === pagina ? ' aria-current="page"' : ""}>${t}</a>`;
    }).join("")}</div>
    <div class="nav-redes">${redes("corto")}</div>
  </nav>`;

const pie = () => `
  <footer class="pie">
    <div class="pie-arriba">
      <h2 class="titulo aparece">${esc(SITIO.contacto.cierre)}</h2>
      <p class="aparece">${esc(SITIO.contacto.texto)}</p>
    </div>
    <div class="linea aparece"></div>
    <div class="pie-datos">
      <div><a class="enlace" href="mailto:${esc(SITIO.email)}">${esc(SITIO.email)}</a>
      <a class="enlace" href="tel:${esc(SITIO.telefono.replace(/[^+\d]/g, ""))}">${esc(SITIO.telefono)}</a></div>
      <div>${redes("nombre")}</div>
    </div>
    <p class="pie-legal">© ${anioActual} ${esc(SITIO.nombre)}</p>
  </footer>`;

const intro = (texto, nota = "") => `
  <section class="intro">
    <h1 class="intro-texto aparece">${esc(texto)}</h1>
    ${nota ? `<p class="aparece">${nota}</p>` : ""}
  </section>`;

const seccion = (titulo, cuerpo) => `
  <section class="seccion">
    <h2 class="titulo aparece">${titulo}</h2>
    <div class="linea aparece"></div>
    ${cuerpo}
  </section>`;

const textoFoto = (o) => `Obra de ${SITIO.nombre}${o.anio ? `, ${o.anio}` : ""}`;
const tarjeta = (o) => `
  <a class="pieza" href="?foto=${esc(o.id)}" data-foto="${esc(o.id)}">
    <span class="marco"><img src="${esc(o.grilla.src)}" width="${o.grilla.ancho}" height="${o.grilla.alto}" alt="${esc(textoFoto(o))}" loading="lazy" decoding="async"></span>
  </a>`;

/* Categorías: las destacadas (la "x" de Home en la planilla) y los años, del más nuevo al más viejo. */
const DESTACADAS = "destacadas";
const anios = () => [...new Set(OBRAS.map((o) => o.anio).filter(Boolean))].sort((a, b) => b.localeCompare(a, "es", { numeric: true }));
const esDe = (o, categoria) => (categoria === DESTACADAS ? o.home : o.anio === categoria);
const categorias = (lista) => `
  <div class="filtros" role="group" aria-label="Categorías">${lista.map((c) => `
    <button data-filtro="${esc(c)}" aria-pressed="false">${c === DESTACADAS ? "Destacadas" : esc(c)}</button>`).join("")}
  </div>`;

/* ---------- páginas ---------- */
const paginas = {
  inicio: () => `
    ${intro(SITIO.inicio.intro)}
    <div class="controles controles-inicio">${categorias([DESTACADAS, ...anios()])}</div>
    <div class="grilla">${OBRAS.map(tarjeta).join("")}</div>`,

  info: () => `
    ${intro(SITIO.info.intro, `<span class="gris">${esc(SITIO.info.nota)}</span>`)}
    <div class="tira"><div>${SITIO.info.imagenes.map((s) => `<img src="${esc(s)}" alt="">`).join("")}</div></div>
    ${seccion("Biografía.", `<div class="biografia">${SITIO.info.biografia.map((t) => `
      <p class="aparece">${esc(t)}</p>`).join("")}</div>`)}
    ${seccion("Experiencia.", `<div class="dos">
      <p class="aparece">${esc(SITIO.info.experiencia)}</p>
      <dl class="tres">${SITIO.info.numeros.map((n) => `
        <div class="aparece"><dd>${esc(n.valor)}</dd><dt>${esc(n.texto)}</dt></div>`).join("")}</dl></div>`)}
    ${seccion("Logros.", `<ul class="filas">${SITIO.info.logros.map((l) => `
      <li class="aparece"><b>${esc(l.titulo)}</b><span>${esc(l.detalle)}</span><span>${esc(l.anio)}</span></li>`).join("")}</ul>`)}`,

  contacto: () => `
    <section class="encabezado">
      <h1 class="titular aparece">Contacto.</h1>
      <div class="linea aparece"></div>
    </section>
    <div class="dos contacto">
      <p>${esc(SITIO.contacto.texto)}</p>
      <form>
        <label>Nombre*<input name="nombre" autocomplete="name" required></label>
        <label>Email*<input name="email" type="email" autocomplete="email" required></label>
        <label>Teléfono<input name="telefono" type="tel" autocomplete="tel"></label>
        <label>Mensaje*<textarea name="mensaje" rows="5" required></textarea></label>
        <button class="enlace">Enviar mensaje</button>
      </form>
    </div>`,
};

main.insertAdjacentHTML("beforebegin", (["inicio", "info"].includes(pagina) ? portadaNombre() : "") + nav());
let OBRAS = [];
let sinFotos = false;
if (pagina === "inicio") {
  try {
    const r = await fetch("datos/obras.json");
    if (!r.ok) throw new Error(`obras.json: ${r.status}`);
    OBRAS = await r.json();
  } catch (e) {
    console.error(e);
    sinFotos = true;
  }
}
main.innerHTML = paginas[pagina]();
if (sinFotos) main.querySelector(".grilla").insertAdjacentHTML("beforebegin", '<p class="aviso">No se pudieron cargar las fotos. Probá recargar la página.</p>');
main.insertAdjacentHTML("afterend", pie());

/* ---------- masonry: cada pieza va a la columna más corta ---------- */
function acomodar(grilla) {
  const estilo = getComputedStyle(grilla);
  const cols = +estilo.getPropertyValue("--cols");
  const sep = parseFloat(estilo.getPropertyValue("--sep"));
  const aire = parseFloat(estilo.getPropertyValue("--aire"));
  const piezas = [...grilla.children].filter((e) => !e.hidden);
  const ancho = (grilla.clientWidth - sep * (cols - 1)) / cols;
  piezas.forEach((e) => (e.style.width = ancho + "px"));
  const altos = piezas.map((e) => e.offsetHeight);
  const y = Array(cols).fill(0);
  piezas.forEach((e, i) => {
    const c = y.indexOf(Math.min(...y));
    e.style.transform = `translate(${c * (ancho + sep)}px, ${y[c]}px)`;
    y[c] += altos[i] + aire;
  });
  grilla.style.height = Math.max(0, ...y) - (piezas.length ? aire : 0) + "px";
}
const grillas = [...document.querySelectorAll(".grilla")];
grillas.forEach((g) => {
  let previo = 0;
  new ResizeObserver(() => {
    if (g.clientWidth !== previo) {
      previo = g.clientWidth;
      acomodar(g);
    }
  }).observe(g);
  g.querySelectorAll("img").forEach((img) => {
    const lista = () => {
      img.closest(".pieza").classList.add("cargada");
      // Con las medidas puestas, el lugar ya está reservado.
      if (!img.hasAttribute("width")) acomodar(g);
    };
    if (img.complete) lista();
    else {
      img.addEventListener("load", lista);
      img.addEventListener("error", lista);
    }
  });
  // Las transiciones de posición se activan recién con la grilla ya armada.
  const armar = () => requestAnimationFrame(() => g.classList.add("armada"));
  if (document.readyState === "complete") armar();
  else addEventListener("load", armar);
});
document.fonts?.ready.then(() => grillas.forEach(acomodar));

/* ---------- filtros ---------- */
main.addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-filtro]");
  if (b) filtrar(b);
});
function filtrar(boton) {
  boton.parentElement.querySelectorAll("button").forEach((o) => o.setAttribute("aria-pressed", o === boton));
  const categoria = boton.dataset.filtro;
  // Las piezas están en el mismo orden que OBRAS.
  [...grillas[0].children].forEach((e, i) => (e.hidden = !esDe(OBRAS[i], categoria)));
  acomodar(grillas[0]);
  // La categoría queda en la dirección, para poder compartirla o recargar.
  const u = new URL(location.href);
  u.hash = boton === filtros[0] ? "" : categoria;
  history.replaceState(null, "", u);
}
// Al entrar se muestra la primera categoría, salvo que la dirección traiga otra o una foto que no esté en ella.
const fotoPedida = () => new URLSearchParams(location.search).get("foto");
const filtros = [...document.querySelectorAll("[data-filtro]")];
if (OBRAS.length) {
  const inicial = filtros.find((b) => "#" + encodeURIComponent(b.dataset.filtro) === location.hash) || filtros[0];
  const pedida = OBRAS.find((o) => o.id === fotoPedida());
  filtrar(!pedida || esDe(pedida, inicial.dataset.filtro) ? inicial
    : filtros.find((b) => esDe(pedida, b.dataset.filtro)) || inicial);
}

/* ---------- lightbox ----------
   La foto abierta queda en la dirección (?foto=id): se puede compartir y "atrás" la cierra. */
if (OBRAS.length) {
  document.body.insertAdjacentHTML("beforeend", `
    <dialog class="visor" aria-label="Foto ampliada">
      <div class="visor-barra"><span class="visor-cuenta" aria-live="polite"></span><button class="enlace" data-visor="cerrar">Cerrar</button></div>
      <div class="visor-foto"><img alt=""></div>
      <div class="visor-barra"><span class="visor-flechas"><button data-visor="-1" aria-label="Foto anterior">←</button><button data-visor="1" aria-label="Foto siguiente">→</button></span></div>
    </dialog>`);
  const visor = document.querySelector(".visor");
  const foto = visor.querySelector("img");
  let lista = [];
  let actual = 0;

  const direccion = (id) => {
    const u = new URL(location.href);
    if (id) u.searchParams.set("foto", id);
    else u.searchParams.delete("foto");
    return u;
  };
  const mostrar = (i, sentido = 1) => {
    actual = (i + lista.length) % lista.length;
    const o = lista[actual];
    foto.style.setProperty("--ancho", o.grande.ancho);
    foto.style.setProperty("--alto", o.grande.alto);
    foto.alt = textoFoto(o);
    // Primero la de la grilla, que ya está cargada; la grande entra cuando termina de bajar.
    foto.src = o.grilla.src;
    const grande = new Image();
    grande.onload = () => {
      if (lista[actual] === o) foto.src = o.grande.src;
      new Image().src = lista[(actual + sentido + lista.length) % lista.length].grande.src;
    };
    grande.src = o.grande.src;
    visor.querySelector(".visor-cuenta").textContent = `${actual + 1} / ${lista.length}`;
    visor.querySelector(".visor-flechas").hidden = lista.length < 2;
  };
  const abrir = (id) => {
    const visibles = [...grillas[0].children].filter((e) => !e.hidden).map((e) => e.dataset.foto);
    if (!visibles.includes(id)) return false;
    lista = visibles.map((v) => OBRAS.find((o) => o.id === v));
    mostrar(visibles.indexOf(id));
    if (!visor.open) visor.showModal();
    return true;
  };
  const pasar = (sentido) => {
    if (lista.length < 2) return;
    mostrar(actual + sentido, sentido);
    history.replaceState(history.state, "", direccion(lista[actual].id));
  };

  main.addEventListener("click", (ev) => {
    const pieza = ev.target.closest("[data-foto]");
    // Con Cmd, Ctrl o Mayús se abre en otra pestaña, como cualquier enlace.
    if (!pieza || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    ev.preventDefault();
    if (abrir(pieza.dataset.foto)) history.pushState({ visor: true }, "", direccion(pieza.dataset.foto));
  });
  visor.addEventListener("click", (ev) => {
    const accion = ev.target.closest("[data-visor]")?.dataset.visor;
    if (accion === "cerrar") visor.close();
    else if (accion) pasar(+accion);
    else if (ev.target !== foto) visor.close();
  });
  visor.addEventListener("keydown", (ev) => {
    const sentido = { ArrowLeft: -1, ArrowRight: 1 }[ev.key];
    if (!sentido || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    ev.preventDefault();
    pasar(sentido);
  });
  // Al cerrar (botón, Esc o clic afuera) la dirección vuelve a la de la grilla.
  visor.addEventListener("close", () => {
    if (!fotoPedida()) return;
    if (history.state?.visor) history.back();
    else history.replaceState(null, "", direccion(null));
  });
  addEventListener("popstate", () => {
    if (!(fotoPedida() && abrir(fotoPedida())) && visor.open) visor.close();
  });

  let toque = null;
  visor.addEventListener("touchstart", (ev) => {
    toque = ev.touches.length === 1 && (window.visualViewport?.scale ?? 1) <= 1.01
      ? { x: ev.touches[0].clientX, y: ev.touches[0].clientY } : null;
  }, { passive: true });
  visor.addEventListener("touchend", (ev) => {
    if (!toque) return;
    const x = ev.changedTouches[0].clientX - toque.x;
    const y = ev.changedTouches[0].clientY - toque.y;
    toque = null;
    if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.5) pasar(x < 0 ? 1 : -1);
  });

  if (fotoPedida() && !abrir(fotoPedida())) history.replaceState(null, "", direccion(null));
}

/* ---------- contacto: abre el programa de correo ---------- */
main.querySelector("form")?.addEventListener("submit", (ev) => {
  ev.preventDefault();
  const d = new FormData(ev.target);
  const cuerpo = `${d.get("mensaje")}\n\n${d.get("nombre")}\n${d.get("email")}\n${d.get("telefono")}`;
  location.href = `mailto:${SITIO.email}?subject=${encodeURIComponent("Consulta de " + d.get("nombre"))}&body=${encodeURIComponent(cuerpo)}`;
});

/* ---------- movimiento ---------- */
const mirar = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) {
    e.target.classList.add("visible");
    mirar.unobserve(e.target);
  }
}), { rootMargin: "0px 0px -6% 0px" });
document.querySelectorAll(".aparece, .grilla .pieza").forEach((e) => mirar.observe(e));

const tira = document.querySelector(".tira");
if (tira && !quieto) {
  const mover = () => {
    const r = tira.getBoundingClientRect();
    const avance = Math.min(1, Math.max(0, scrollY / (r.bottom + scrollY)));
    tira.firstElementChild.style.transform = `translateX(${-avance * (tira.firstElementChild.scrollWidth - tira.clientWidth)}px)`;
  };
  addEventListener("scroll", mover, { passive: true });
  addEventListener("resize", mover);
}
