/* Arma las páginas a partir de contenido.js. */
const pagina = document.body.dataset.pagina;
const main = document.querySelector("main");
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
const anioActual = new Date().getFullYear();

/* ---------- piezas ---------- */
const NAV = [
  ["inicio", "inicio.html", "Inicio"],
  ["info", "info.html", "Info"],
  ["proyectos", "proyectos.html", "Proyectos"],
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
      const actual = id === pagina || (id === "proyectos" && pagina === "proyecto");
      return `<a class="enlace" href="${url}"${actual ? ' aria-current="page"' : ""}>${t}</a>`;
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

const intro = (texto, nota) => `
  <section class="intro">
    <h1 class="intro-texto aparece">${esc(texto)}</h1>
    <p class="aparece">${nota}</p>
  </section>`;

const seccion = (titulo, cuerpo) => `
  <section class="seccion">
    <h2 class="titulo aparece">${titulo}</h2>
    <div class="linea aparece"></div>
    ${cuerpo}
  </section>`;

const tarjeta = (p) => `
  <a class="pieza" href="proyecto.html?p=${encodeURIComponent(p.id)}" data-categoria="${esc(p.categoria)}">
    <span class="marco"><img src="${esc(p.portada)}" alt="" decoding="async"></span>
    <span class="epigrafe"><b>${esc(p.titulo)}</b> <i>${esc(p.categoria)}</i>${p.anio !== p.categoria ? `<em>${esc(p.anio)}</em>` : ""}</span>
  </a>`;

/* ---------- páginas ---------- */
const paginas = {
  inicio: () => `
    ${intro(SITIO.inicio.intro, `${esc(SITIO.inicio.nota)} <span class="gris">© ${anioActual}</span>`)}
    <div class="grilla">${PROYECTOS.filter((p) => p.destacado).map(tarjeta).join("")}</div>`,

  info: () => `
    ${intro(SITIO.info.intro, `<span class="gris">${esc(SITIO.info.nota)}</span>`)}
    <div class="tira"><div>${SITIO.info.imagenes.map((s) => `<img src="${esc(s)}" alt="">`).join("")}</div></div>
    ${seccion("Experiencia.", `<div class="dos">
      <p class="aparece">${esc(SITIO.info.experiencia)}</p>
      <dl class="tres">${SITIO.info.numeros.map((n) => `
        <div class="aparece"><dd>${esc(n.valor)}</dd><dt>${esc(n.texto)}</dt></div>`).join("")}</dl></div>`)}
    ${seccion("Logros.", `<ul class="filas">${SITIO.info.logros.map((l) => `
      <li class="aparece"><b>${esc(l.titulo)}</b><span>${esc(l.detalle)}</span><span>${esc(l.anio)}</span></li>`).join("")}</ul>`)}`,

  proyectos: () => {
    const cats = [...new Set(PROYECTOS.map((p) => p.categoria))].sort((a, b) => b.localeCompare(a, "es", { numeric: true }));
    return `
    <section class="encabezado">
      <h1 class="titular aparece">Proyectos.</h1>
      <div class="controles">
        <div class="filtros" role="group" aria-label="Filtrar por año">${cats.map((c) => `
          <button data-filtro="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join("")}
        </div>
        <div class="vistas" role="group" aria-label="Vista">
          <button data-vista="grilla" aria-pressed="true">Grilla</button> / <button data-vista="lista" aria-pressed="false">Lista</button>
        </div>
      </div>
      <div class="linea aparece"></div>
    </section>
    <div class="grilla grilla-4">${PROYECTOS.map(tarjeta).join("")}</div>`;
  },

  proyecto: () => {
    const id = new URLSearchParams(location.search).get("p");
    const i = PROYECTOS.findIndex((p) => p.id === id);
    if (i < 0) return `
      <section class="encabezado"><h1 class="titular">No encontrado.</h1>
      <p><a class="enlace" href="proyectos.html">Ver todos los proyectos</a></p></section>`;
    const p = PROYECTOS[i];
    const sig = PROYECTOS[(i + 1) % PROYECTOS.length];
    document.title = `${p.titulo} | ${SITIO.nombre}`;
    return `
    <section class="encabezado">
      <div class="ficha">
        <h1 class="titular aparece">${esc(p.titulo)}</h1>
        <dl class="aparece">${[["Categoría", p.categoria], ["Técnica", p.tecnica], ["Año", p.anio]]
          .filter(([a]) => a !== "Categoría" || p.categoria !== p.anio)
          .map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>
      </div>
      <div class="linea aparece"></div>
    </section>
    <div class="detalle">
      <div class="grilla grilla-2">${p.imagenes.map((s, n) => `
        <div class="pieza"><span class="marco"><img src="${esc(s)}" alt="${esc(p.titulo)}, imagen ${n + 1}" decoding="async"></span></div>`).join("")}</div>
      <aside>
        <p class="intro-texto">${esc(p.texto)}</p>
        <h2>Créditos</h2>
        <dl>${p.creditos.map((c) => `<div><dt>${esc(c.rol)}</dt><dd>${esc(c.nombre)}</dd></div>`).join("")}</dl>
      </aside>
    </div>
    <a class="siguiente" href="proyecto.html?p=${encodeURIComponent(sig.id)}"><span>Siguiente</span><span class="titulo">${esc(sig.titulo)}</span></a>`;
  },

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

main.innerHTML = paginas[pagina]();
main.insertAdjacentHTML("beforebegin", (["inicio", "info"].includes(pagina) ? portadaNombre() : "") + nav());
main.insertAdjacentHTML("afterend", pie());

/* ---------- masonry: cada pieza va a la columna más corta ---------- */
function acomodar(grilla) {
  const estilo = getComputedStyle(grilla);
  const cols = +estilo.getPropertyValue("--cols");
  const sep = parseFloat(estilo.getPropertyValue("--sep"));
  const aire = parseFloat(estilo.getPropertyValue("--aire"));
  const piezas = [...grilla.children].filter((e) => !e.hidden);
  if (grilla.classList.contains("lista")) {
    grilla.style.height = "";
    return;
  }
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
      acomodar(g);
    };
    if (img.complete) lista();
    else {
      img.addEventListener("load", lista);
      img.addEventListener("error", lista);
    }
  });
  // Las transiciones de posición se activan recién con la grilla ya armada.
  addEventListener("load", () => requestAnimationFrame(() => g.classList.add("armada")));
});
document.fonts?.ready.then(() => grillas.forEach(acomodar));

/* ---------- filtros y vista ---------- */
main.addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-filtro], [data-vista]");
  if (!b) return;
  if ("filtro" in b.dataset) return filtrar(b);
  b.parentElement.querySelectorAll("button").forEach((o) => o.setAttribute("aria-pressed", o === b));
  grillas[0].classList.toggle("lista", b.dataset.vista === "lista");
  acomodar(grillas[0]);
});
function filtrar(boton) {
  boton.parentElement.querySelectorAll("button").forEach((o) => o.setAttribute("aria-pressed", o === boton));
  [...grillas[0].children].forEach((e) => (e.hidden = e.dataset.categoria !== boton.dataset.filtro));
  acomodar(grillas[0]);
  // El año queda en la dirección, para conservarlo al volver desde un proyecto.
  history.replaceState(null, "", "#" + encodeURIComponent(boton.dataset.filtro));
}
// Al entrar se muestra el año más nuevo, salvo que la dirección traiga otro.
const filtros = [...document.querySelectorAll("[data-filtro]")];
if (filtros.length) filtrar(filtros.find((b) => "#" + encodeURIComponent(b.dataset.filtro) === location.hash) || filtros[0]);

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
