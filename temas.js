// Temas instalados. Para añadir uno: crea tema-<id>.js y pon su id aquí. El primero es el de reserva.
window.LISTA_TEMAS = ["tejado", "joseon", "ramen", "muralla", "nube", "monaco", "ecuador", "murcia", "pr", "walkman"];
window.TEMAS = {};
window.registrarTema = function (t) { window.TEMAS[t.id] = t; };

// Piezas animadas. Van por encima de la imagen, sin tocarla. Coordenadas sobre 672x1456.
window.FX = (function () {
  function rep(lista, f) { return lista.map(f).join(""); }
  function retraso(i, paso) { return ' style="animation-delay:-' + (i * paso).toFixed(2) + 's"'; }
  function halo(x, y, r, color, clase, i) {
    var id = "h" + color.slice(1);
    return '<radialGradient id="ID_' + id + x + "_" + y + '"><stop offset="0" stop-color="' + color + '" stop-opacity=".85"/><stop offset="1" stop-color="' + color + '" stop-opacity="0"/></radialGradient>' +
      '<circle class="' + clase + '"' + retraso(i || 0, 0.37) + ' cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#ID_' + id + x + "_" + y + ')"/>';
  }
  return {
    luces: function (puntos, color) { return rep(puntos, function (p, i) { return halo(p[0], p[1], p[2], color || "#ffbe6b", "luz", i); }); },
    petalos: function (color, puntos) { return rep(puntos, function (p, i) { return '<g class="cae"' + retraso(i, 1.3) + '><ellipse transform="translate(' + p[0] + ' ' + p[1] + ') rotate(-30)" rx="11" ry="6" fill="' + color + '"/></g>'; }); },
    vapor: function (x, y) { return '<g fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round">' + rep([-34, 0, 34], function (d, i) { return '<path class="vapor"' + retraso(i, 1.1) + ' d="M' + (x + d) + ' ' + y + 'q-22 -30 0 -55t0 -55"/>'; }) + "</g>"; },
    nubes: function (puntos, color) { return rep(puntos, function (p, i) { return '<g class="nube"' + retraso(i, 7) + '>' + halo(p[0], p[1], p[2], color || "#ffffff", "plano").replace('class="plano"', 'class="plano" transform="translate(' + p[0] + ' ' + p[1] + ') scale(1 .32) translate(' + -p[0] + ' ' + -p[1] + ')"') + "</g>"; }); },
    destellos: function (puntos, color) { return rep(puntos, function (p, i) { return '<rect class="brillo"' + retraso(i, 0.41) + ' x="' + p[0] + '" y="' + p[1] + '" width="34" height="4" rx="2" fill="' + (color || "#fff3c4") + '"/>'; }); },
    estrellas: function (puntos, color) { return rep(puntos, function (p, i) { return '<path class="estrella"' + retraso(i, 0.29) + ' d="M' + p[0] + ' ' + (p[1] - 11) + 'l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="' + (color || "#fff4cf") + '"/>'; }); },
    pajaros: function (puntos) { return rep(puntos, function (p, i) { return '<g class="vuela"' + retraso(i, 3.1) + '><path d="M' + p[0] + ' ' + p[1] + 'q12-13 22 0q10-13 22 0" fill="none" stroke="#3b2b3f" stroke-width="4" stroke-linecap="round"/></g>'; }); },
    paneles: function (puntos) { return rep(puntos, function (p, i) { return '<rect class="brillo"' + retraso(i, 0.5) + ' x="' + p[0] + '" y="' + p[1] + '" width="' + p[2] + '" height="' + p[3] + '" rx="10" fill="' + p[4] + '"/>'; }); },
    cielo: function (color, alto) { return '<linearGradient id="ID_cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + color + '"/><stop offset="1" stop-color="' + color + '" stop-opacity="0"/></linearGradient><rect class="atardece" width="672" height="' + alto + '" fill="url(#ID_cielo)"/>'; },
    // Solo cuando suena la radio
    fuegos: function (puntos) { return '<g class="suena">' + rep(puntos, function (p, i) { var r = ""; for (var k = 0; k < 10; k++) { var a = k * Math.PI / 5; r += "M" + Math.round(p[0] + 14 * Math.cos(a)) + " " + Math.round(p[1] + 14 * Math.sin(a)) + "L" + Math.round(p[0] + 48 * Math.cos(a)) + " " + Math.round(p[1] + 48 * Math.sin(a)); } return '<path class="estalla"' + retraso(i, 0.8) + ' d="' + r + '" stroke="' + p[2] + '" stroke-width="5" stroke-linecap="round"/>'; }) + "</g>"; },
    altavoces: function (puntos) { return '<g class="suena" fill="none" stroke="#ffd27a" stroke-width="5">' + rep(puntos, function (p, i) { return '<circle class="pulso"' + retraso(i, 0.2) + ' cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '"/>'; }) + "</g>"; },
    notas: function (puntos, color) { return '<g class="suena" fill="' + (color || "#fff4cf") + '" font-size="42">' + rep(puntos, function (p, i) { return '<text class="nota"' + retraso(i, 0.9) + ' x="' + p[0] + '" y="' + p[1] + '">' + (i % 2 ? "♫" : "♪") + "</text>"; }) + "</g>"; },
    ondas: function (x, y, color) { var r = '<g class="suena ondas" fill="none" stroke="' + (color || "#e2f4ff") + '" stroke-width="7" stroke-linecap="round">'; [0, 1, 2].forEach(function (n) { var d = 92 + n * 24, h = 22 + n * 13; r += '<path d="M' + (x - d) + " " + (y - h) + "q-" + (14 + n * 7) + " " + h + " 0 " + 2 * h + '"/><path d="M' + (x + d) + " " + (y - h) + "q" + (14 + n * 7) + " " + h + " 0 " + 2 * h + '"/>'; }); return r + "</g>"; },
    giro: function (x, y) { return '<circle class="giro" cx="' + x + '" cy="' + y + '" r="34" fill="none" stroke="#1b8ce3" stroke-width="10" stroke-linecap="round" stroke-dasharray="150 70"/>'; }
  };
})();

// Crea un tema a partir de una imagen: cabecera (recorte desde "corte") y splash (imagen entera)
window.temaImagen = function (o) {
  function svg(vista, prefijo) {
    return '<svg viewBox="' + vista + '" preserveAspectRatio="xMidYMid slice"><image href="t-' + o.id + '.jpg" width="672" height="1456"/>' + o.efectos.replace(/ID_/g, prefijo + o.id) + "</svg>";
  }
  o.imagen = "t-" + o.id + ".jpg";
  o.cabecera = svg("0 " + (o.corte - 140) + " 672 813", "c");
  o.splash = svg("0 0 672 1456", "s");
  window.registrarTema(o);
};
// Paleta: fondo, panel, texto, gris, acento, rojo, turquesa, sobre el acento, barra, ajustes, borde
window.paleta = function (f, p, t, g, a, r, q, s, barra, hoja, borde) {
  return { "--fondo": f, "--panel": p, "--texto": t, "--gris": g, "--acento": a, "--rojo": r, "--turquesa": q, "--sobre": s, "--barra": barra, "--hoja": hoja, "--borde": borde };
};
