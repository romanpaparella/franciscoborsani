/* LOS TEXTOS DEL SITIO SE EDITAN ACÁ. Las fotos, el statement y la biografía salen
   de la planilla. Los textos actuales son de relleno. */
const SITIO = {
  nombre: "Borsani",
  nombreCompleto: "Francisco Borsani", // en el pie
  ubicacion: "Buenos Aires / Mendoza. Argentina",
  // Foto cuadrada de Fran, al lado del texto de Home. Para cambiarla, reemplazá img/retrato.jpg.
  retrato: "img/retrato.jpg",
  redes: [
    { nombre: "Instagram", corto: "IG", usuario: "@franciscoborsani", url: "https://www.instagram.com/franciscoborsani/" },
    { nombre: "Behance", corto: "BE", url: "#" },
    { nombre: "LinkedIn", corto: "LI", url: "#" },
  ],

  // Si el email queda vacío, no se muestra.
  contacto: { email: "franborsani@gmail.com" },

  // Los textos de Bio están en la pestaña "Textos" de la planilla.
  bio: {
    imagenes: ["img/fran-04.jpg", "img/fran-03.jpg", "img/fran-05.jpg", "img/fran-10.jpg", "img/fran-08.jpg", "img/fran-06.jpg"],
  },
};
