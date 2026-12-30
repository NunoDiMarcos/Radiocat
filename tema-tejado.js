// Tema principal: tejado coreano, luna y K
registrarTema({
  id: "tejado",
  nombre: { es: "Tejado y luna", en: "Rooftop moon" },
  colores: { "--fondo": "#14112b", "--panel": "#211d42", "--texto": "#fbf1d8", "--gris": "#a49dc4", "--acento": "#f4d58d", "--rojo": "#d9503f", "--turquesa": "#2f8f86" },
  // Cabecera: recorte de la ilustración. Las ondas salen de la cola cuando suena.
  cabecera: '<svg viewBox="0 420 672 600" preserveAspectRatio="xMidYMid slice"><image href="splash.jpg" width="672" height="1456"/>' +
    '<g class="ondas" fill="none" stroke="#bfe6ff" stroke-width="7" stroke-linecap="round">' +
    '<path d="M482 460q-18 24 0 50"/><path d="M462 446q-30 39 0 78"/><path d="M566 460q18 24 0 50"/><path d="M586 446q30 39 0 78"/></g></svg>',
  css: ''   // estilos extra propios del tema
});
