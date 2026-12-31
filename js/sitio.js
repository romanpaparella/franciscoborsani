/* Arma las cuatro páginas: inicio.html, bio.html, trabajo.html ("#2024" al final elige el año) y contacto.html.
   Todas cargan este mismo archivo; al pasar de una a otra se cambia la dirección sin recargar, para que
   el nombre y la foto se puedan mover.
   Los textos fijos están en contenido.js; las fotos y la bio salen de la planilla: datos/ se actualiza
   con no-subir/sincronizar.py. */
const main = document.querySelector("main");
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- datos ---------- */
const leer = async (archivo) => {
  try {
    const r = await fetch(archivo);
    if (!r.ok) throw new Error(`${archivo}: ${r.status}`);
    return await r.json();
  } catch (e) {
    console.error(e);
    return null;
  }
};
const [fotos, TEXTOS] = await Promise.all([leer("datos/obras.json"), leer("datos/textos.json")]);
const OBRAS = fotos || [];

/* ---------- piezas ---------- */
const textoFoto = (o) => `Obra de ${SITIO.nombre}${o.anio ? `, ${o.anio}` : ""}`;
const tarjeta = (o, pagina, ancla = "") => `
  <a class="pieza" href="${pagina}?foto=${esc(o.id)}${ancla}" data-foto="${esc(o.id)}">
    <span class="marco"><img src="${esc(o.grilla.src)}" width="${o.grilla.ancho}" height="${o.grilla.alto}" alt="${esc(textoFoto(o))}" loading="lazy" decoding="async"></span>
  </a>`;

// Home muestra las destacadas (la "x" de Home en la planilla), en el orden de la planilla.
const DESTACADAS = OBRAS.filter((o) => o.home);
// Trabajo va por año, del más nuevo al más viejo, y dentro de cada año por tipo.
const ANIOS = [...new Set(OBRAS.map((o) => o.anio).filter(Boolean))].sort((a, b) => b.localeCompare(a, "es", { numeric: true }));
const TIPOS = ["escultura", "dibujo", "pintura"];
const lugar = (o) => (TIPOS.indexOf(o.tipo) + 1) || TIPOS.length + 1;
const POR_ANIO = OBRAS.filter((o) => o.anio).sort((a, b) => lugar(a) - lugar(b));

const seccion = (titulo, cuerpo) => `
  <section class="seccion">
    <h2 class="titulo aparece">${titulo}</h2>
    <div class="linea aparece"></div>
    ${cuerpo}
  </section>`;

const parrafos = (titulo, lista) => seccion(titulo, `<div class="texto">${lista.map((t) => `
  <p>${esc(t)}</p>`).join("")}</div>`);
// Las redes que todavía no tienen dirección no se muestran.
const REDES = SITIO.redes.filter((r) => r.url !== "#");
const redes = (campo) => REDES
  .map((r) => `<a class="enlace" href="${esc(r.url)}" aria-label="${esc(r.nombre)}">${esc(r[campo])}</a>`).join("");
const SECCIONES = { inicio: "Home", bio: "Bio", trabajo: "Trabajo", contacto: "Contacto" };
const enlaceA = (s) => s + ".html";
const dato = (nombre, valor) => `<div><dt>${nombre}</dt><dd>${valor}</dd></div>`;
const sinFotos = fotos ? "" : '<p class="aviso">No se pudieron cargar las fotos. Probá recargar la página.</p>';

/* ---------- página ---------- */
main.insertAdjacentHTML("beforebegin", `
  <header class="cabeza">
    <div class="tapa"><div>
      <a class="nombre" href="inicio.html">${esc(SITIO.nombre)}</a>
      <div class="datos"><p>${esc(SITIO.ubicacion)}</p></div>
    </div></div>
    <div class="menu">
      <nav aria-label="Principal">${Object.entries(SECCIONES).map(([s, t]) => `<a class="enlace" href="${enlaceA(s)}">${t}</a>`).join("")}</nav>
      <div class="menu-redes">${redes("corto")}</div>
    </div>
  </header>`);
main.innerHTML = `
  <div class="pagina inicio" data-seccion="inicio" hidden>
    <section class="intro">
      <div class="presentacion">
        <img class="retrato" src="${esc(SITIO.retrato)}" width="400" height="400" alt="Retrato de ${esc(SITIO.nombreCompleto)}">
        <div>
          <h1 class="aparece">${esc(TEXTOS?.biografia[0] ?? SITIO.nombre)}</h1>
          ${TEXTOS?.biografia[1] ? `<p class="aparece">${esc(TEXTOS.biografia[1])}</p>` : ""}
        </div>
      </div>
      <h2 class="aparece">Obras destacadas</h2>
    </section>
    ${sinFotos}
    <div class="grilla">${DESTACADAS.map((o) => tarjeta(o, "inicio.html")).join("")}</div>
    <p class="seguir"><a class="enlace fijo" href="trabajo.html">Ver todo el trabajo</a></p>
  </div>
  <div class="pagina interna" data-seccion="trabajo" hidden>
    <h1 class="titular">Trabajo.</h1>
    <div class="filtros" role="group" aria-label="Años">${ANIOS.map((a) => `
      <button data-filtro="${esc(a)}" aria-pressed="false">${esc(a)}</button>`).join("")}
    </div>
    <div class="linea"></div>
    ${sinFotos}
    <div class="grilla">${POR_ANIO.map((o) => tarjeta(o, "trabajo.html", "#" + encodeURIComponent(o.anio))).join("")}</div>
  </div>
  <div class="pagina interna" data-seccion="contacto" hidden>
    <h1 class="titular">Contacto.</h1>
    <div class="linea"></div>
    <dl class="contacto">
      ${SITIO.contacto.email ? dato("Email", `<a href="mailto:${esc(SITIO.contacto.email)}">${esc(SITIO.contacto.email)}</a>`) : ""}
      ${REDES.map((r) => dato(esc(r.nombre), `<a href="${esc(r.url)}">${esc(r.usuario || r.nombre)}</a>`)).join("")}
      ${dato("Ubicación", esc(SITIO.ubicacion))}
    </dl>
  </div>
  <div class="pagina interna" data-seccion="bio" hidden>
    <h1 class="titular">Bio.</h1>
    <div class="linea"></div>
    <div class="tira"><div>${SITIO.bio.imagenes.map((s) => `<img src="${esc(s)}" alt="">`).join("")}</div></div>
    ${TEXTOS ? parrafos("Statement.", TEXTOS.statement) + parrafos("Biografía.", TEXTOS.biografia)
      : '<p class="aviso">No se pudieron cargar los textos. Probá recargar la página.</p>'}
  </div>`;
main.insertAdjacentHTML("afterend", `
  <footer class="pie">
    <h2 class="titulo aparece">${esc(SITIO.nombreCompleto)}.</h2>
    <div class="linea aparece"></div>
    <div><p>${esc(SITIO.ubicacion)}</p><div class="redes">${redes("nombre")}</div></div>
    <p class="pie-legal">© ${new Date().getFullYear()} ${esc(SITIO.nombreCompleto)}</p>
  </footer>`);

/* ---------- encabezado ----------
   En Home está desplegado arriba de todo y se pliega al bajar. En las demás páginas se entra ya plegado,
   con el nombre justo encima: al scrollear hacia arriba baja junto con la página. */
const cabeza = document.querySelector(".cabeza");
const anioPedido = () => ANIOS.find((a) => "#" + encodeURIComponent(a) === location.hash);
const seccionDe = (ruta) => {
  const s = ruta.split("/").pop().replace(/\.html$/, "");
  return s in SECCIONES ? s : "inicio";
};
const seccionPedida = () => seccionDe(location.pathname);
const tapa = cabeza.querySelector(".tapa");
let alto = 0;
const medir = () => {
  alto = tapa.offsetHeight;
  document.documentElement.style.setProperty("--alto", alto + "px");
};
medir();
// Donde empieza cada página.
const comienzo = (s) => (s === "inicio" ? 0 : alto);
const plegar = () => {
  const interna = seccionPedida() !== "inicio";
  const siguiendo = interna && scrollY < alto - 1;
  cabeza.style.transition = siguiendo ? "none" : "";
  cabeza.style.transform = siguiendo ? `translateY(${-Math.max(0, scrollY)}px)` : "";
  if (interna || scrollY > 8) cabeza.classList.add("plegada");
  else if (scrollY <= 0) cabeza.classList.remove("plegada");
};
addEventListener("scroll", plegar, { passive: true });
new ResizeObserver(() => {
  const previo = alto;
  medir();
  if (previo === alto) return;
  // Si cambia el ancho de la ventana, el nombre plegado sigue plegado.
  if (seccionPedida() !== "inicio" && scrollY >= previo - 1) scrollBy({ top: alto - previo, behavior: "instant" });
  plegar();
}).observe(tapa);
// Con el teclado se puede llegar al nombre estando plegado: ahí se despliega.
tapa.addEventListener("focusin", () => {
  if (!tapa.querySelector(":focus-visible")) return;
  cabeza.style.transition = cabeza.style.transform = "";
  cabeza.classList.remove("plegada");
});
tapa.addEventListener("focusout", plegar);

/* ---------- masonry: cada pieza va a la columna más corta ---------- */
function acomodar(grilla) {
  if (!grilla.clientWidth) return; // está oculta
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
const [destacadas, trabajo] = main.querySelectorAll(".grilla");
[destacadas, trabajo].forEach((g) => {
  let previo = 0;
  new ResizeObserver(() => {
    if (g.clientWidth && g.clientWidth !== previo) {
      previo = g.clientWidth;
      acomodar(g);
    }
  }).observe(g);
});
main.querySelectorAll(".pieza img").forEach((img) => {
  const lista = () => img.closest(".pieza").classList.add("cargada");
  if (img.complete) lista();
  else {
    img.addEventListener("load", lista);
    img.addEventListener("error", lista);
  }
});
// Las transiciones de posición se activan recién con las grillas ya armadas.
const armar = () => requestAnimationFrame(() => [destacadas, trabajo].forEach((g) => g.classList.add("armada")));
if (document.readyState === "complete") armar();
else addEventListener("load", armar);

/* ---------- años de Trabajo ---------- */
const filtros = [...main.querySelectorAll("[data-filtro]")];
const obras = [...trabajo.children];
function filtrar(anio) {
  filtros.forEach((b) => b.setAttribute("aria-pressed", b.dataset.filtro === anio));
  obras.forEach((e, i) => (e.hidden = POR_ANIO[i].anio !== anio));
  acomodar(trabajo);
}
main.addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-filtro]");
  if (!b) return;
  filtrar(b.dataset.filtro);
  // El año queda en la dirección, para poder compartirlo o recargar.
  const u = new URL(location.href);
  u.hash = b.dataset.filtro;
  history.replaceState(null, "", u);
});

/* ---------- secciones, según la dirección ---------- */
const fotoPedida = () => new URLSearchParams(location.search).get("foto");
const paginas = [...main.children];
const alturas = {};
let seccionActual = null;
let porClic = false;
addEventListener("scroll", () => { if (seccionPedida() === seccionActual) alturas[seccionActual] = scrollY; }, { passive: true });
document.addEventListener("click", (ev) => {
  const a = ev.target.closest("a[href]");
  // Con Cmd, Ctrl o Mayús se abre en otra pestaña, como cualquier enlace.
  if (!a || a.dataset.foto || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
  if (!Object.keys(SECCIONES).some((s) => a.getAttribute("href") === enlaceA(s))) return;
  ev.preventDefault();
  if (a.href === location.href) return scrollTo({ top: comienzo(seccionPedida()), behavior: quieto ? "auto" : "smooth" });
  history.pushState(null, "", a.href);
  porClic = true;
  mostrarSeccion();
});
function mostrarSeccion() {
  const s = seccionPedida();
  const cambia = s !== seccionActual;
  const altura = porClic ? comienzo(s) : alturas[s] ?? comienzo(s);
  if (s === "trabajo") filtrar(anioPedido() || ANIOS[0]);
  if (cambia || porClic) {
    seccionActual = s;
    paginas.forEach((p) => (p.hidden = p.dataset.seccion !== s));
    document.title = (s === "inicio" ? "" : SECCIONES[s] + " | ") + SITIO.nombre;
    cabeza.querySelectorAll(".menu nav a").forEach((a) => {
      if (a.getAttribute("href") === enlaceA(s)) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    [destacadas, trabajo].forEach(acomodar);
    scrollTo({ top: altura, behavior: "instant" });
  }
  porClic = false;
  plegar();
}
// Una dirección con foto (?foto=id) abre la página donde está: Home si es destacada, si no su año.
const pedida = OBRAS.find((o) => o.id === fotoPedida());
if (pedida?.anio && (seccionPedida() === "trabajo" ? (anioPedido() || ANIOS[0]) !== pedida.anio : !pedida.home)) {
  history.replaceState(history.state, "", `trabajo.html?foto=${pedida.id}#${encodeURIComponent(pedida.anio)}`);
}
addEventListener("popstate", mostrarSeccion);
mostrarSeccion();

/* ---------- lightbox ----------
   La foto abierta queda en la dirección (?foto=id): se puede compartir y "atrás" la cierra. */
if (OBRAS.length) {
  document.body.insertAdjacentHTML("beforeend", `
    <dialog class="visor" aria-label="Foto ampliada">
      <div class="visor-barra"><span class="visor-cuenta" aria-live="polite"></span><button class="visor-cerrar" data-visor="cerrar" aria-label="Cerrar"><svg viewBox="0 0 20 20" width="28" height="28" aria-hidden="true"><path d="M2 2l16 16M18 2L2 18" stroke="currentColor" stroke-width="2"/></svg></button></div>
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
    foto.style.setProperty("--alto-foto", o.grande.alto);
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
    const visibles = [...main.querySelectorAll(".pagina:not([hidden]) .pieza:not([hidden])")].map((e) => e.dataset.foto);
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

/* ---------- movimiento ---------- */
const mirar = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) {
    e.target.classList.add("visible");
    mirar.unobserve(e.target);
  }
}), { rootMargin: "0px 0px -6% 0px" });
document.querySelectorAll(".aparece, .pieza").forEach((e) => mirar.observe(e));

const tira = document.querySelector(".tira");
if (tira && !quieto) {
  const mover = () => {
    const r = tira.getBoundingClientRect();
    if (!r.height) return;
    const bajado = scrollY - alto;
    const avance = Math.min(1, Math.max(0, bajado / (r.bottom + bajado)));
    tira.firstElementChild.style.transform = `translateX(${-avance * (tira.firstElementChild.scrollWidth - tira.clientWidth)}px)`;
  };
  addEventListener("scroll", mover, { passive: true });
  addEventListener("resize", mover);
}
