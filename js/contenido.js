/* LOS TEXTOS DEL SITIO SE EDITAN ACÁ. Las fotos salen de la planilla.
   Los textos actuales son de relleno. */
const SITIO = {
  nombre: "Borsani",
  ubicacion: "Buenos Aires / Mendoza / Argentina",
  email: "hola@ejemplo.com",
  telefono: "+00 000 000 000",
  redes: [
    { corto: "IG", nombre: "Instagram", url: "https://www.instagram.com/franciscoborsani/" },
    { corto: "BE", nombre: "Behance", url: "#" },
    { corto: "LI", nombre: "LinkedIn", url: "#" },
  ],

  inicio: {
    intro: "Acá va la presentación de Fran en una o dos líneas: qué hace y qué le interesa.",
  },

  info: {
    intro: "Acá va una bio un poco más larga: de dónde viene Fran, qué le interesa y cómo trabaja.",
    nota: "Desde 0000",
    imagenes: ["img/fran-04.jpg", "img/fran-03.jpg", "img/fran-05.jpg", "img/fran-10.jpg", "img/fran-08.jpg", "img/fran-06.jpg"],
    // Un texto entre comillas por párrafo; se pueden sumar o sacar.
    biografia: [
      "Acá va el primer párrafo de la biografía: dónde nació Fran, dónde vive y cómo empezó.",
      "Acá va el segundo párrafo: con qué materiales trabaja, qué temas le interesan y en qué está ahora.",
    ],
    experiencia: "Acá va un resumen del recorrido de Fran: formación, muestras y residencias.",
    numeros: [
      { valor: "00", texto: "Años de trayectoria" },
      { valor: "00", texto: "Muestras" },
      { valor: "00", texto: "Obras" },
    ],
    logros: [
      { titulo: "Premio o muestra", detalle: "Institución", anio: "0000" },
      { titulo: "Premio o muestra", detalle: "Institución", anio: "0000" },
      { titulo: "Premio o muestra", detalle: "Institución", anio: "0000" },
    ],
  },

  contacto: {
    texto: "Acá va una invitación a escribir y en cuánto tiempo responde Fran.",
    cierre: "Hablemos.",
  },
};
