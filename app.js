(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var audio = $("audio"), CLAVE = "radioDeluxe.ios.v1";
  var lista, actual = null, quiere = false, reintentos = 0, reloj = null, editando = -1, claveEstado = "toca", idioma, tema;

  function leer(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function escribir(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  try { lista = JSON.parse(leer(CLAVE)); } catch (e) {}
  if (!Array.isArray(lista)) lista = window.EMISORAS_INICIALES.slice();
  idioma = leer("radioK.idioma") || (/^es/i.test(navigator.language) ? "es" : "en");

  function t(k) { return window.IDIOMAS[idioma][k]; }
  function guardar() { if (!escribir(CLAVE, JSON.stringify(lista))) alert(t("nopudo")); }
  function nodo(tag, clase, texto) {
    var el = document.createElement(tag);
    if (clase) el.className = clase;
    if (texto) el.textContent = texto;
    return el;
  }
  // fase: parado | conectando | sonando | error
  function estado(clave, fase) {
    claveEstado = clave; $("estado").textContent = t(clave);
    ["parado", "conectando", "sonando", "error"].forEach(function (f) { document.body.classList.toggle(f, f === fase); });
  }

  /* ---------- Idioma ---------- */
  function traducir() {
    document.documentElement.lang = idioma;
    document.querySelectorAll("[data-t]").forEach(function (el) { el.textContent = t(el.dataset.t); });
    document.querySelectorAll("[data-ph]").forEach(function (el) { el.placeholder = t(el.dataset.ph); });
    document.querySelectorAll("[data-aria]").forEach(function (el) { el.setAttribute("aria-label", t(el.dataset.aria)); });
    $("ayuda").innerHTML = t("ayuda");
    document.querySelectorAll(".firma").forEach(function (p) { p.textContent = window.CREADOR ? t("creado") + " " + window.CREADOR : ""; });
    $("estado").textContent = t(claveEstado);
    pintar(); opciones();
  }
  function opciones() {
    function rellenar(id, items, activo, alElegir) {
      $(id).innerHTML = "";
      items.forEach(function (it) {
        var b = nodo("button", it[0] === activo ? "si" : "", it[1]); b.type = "button";
        b.onclick = function () { alElegir(it[0]); }; $(id).appendChild(b);
      });
    }
    rellenar("opIdioma", [["es", "Español"], ["en", "English"]], idioma, function (v) { idioma = v; escribir("radioK.idioma", v); traducir(); });
    rellenar("opTema", window.LISTA_TEMAS.filter(function (id) { return window.TEMAS[id]; })
      .map(function (id) { return [id, window.TEMAS[id].nombre[idioma]]; }), tema, function (v) { ponerTema(v); escribir("radioK.tema", v); opciones(); });
    Array.prototype.forEach.call($("opTema").children, function (b, n) {
      var img = new Image(); img.alt = ""; img.src = "mini-" + window.LISTA_TEMAS.filter(function (id) { return window.TEMAS[id]; })[n] + ".jpg";
      b.insertBefore(img, b.firstChild);
    });
  }

  /* ---------- Temas ---------- */
  function ponerTema(id) {
    var def = window.TEMAS[id] || window.TEMAS[window.LISTA_TEMAS[0]];
    if (!def) return;
    tema = def.id;
    var raiz = document.documentElement.style;
    raiz.cssText = "";
    Object.keys(def.colores).forEach(function (k) { raiz.setProperty(k, def.colores[k]); });
    $("arte").innerHTML = def.cabecera;
    document.querySelector('meta[name="theme-color"]').content = def.colores["--fondo"];
    var css = $("cssTema") || document.head.appendChild(nodo("style"));
    css.id = "cssTema"; css.textContent = def.css || "";
  }
  function cargarTemas(fin) {
    var faltan = window.LISTA_TEMAS.length;
    window.LISTA_TEMAS.forEach(function (id) {
      var s = document.createElement("script");
      s.src = "tema-" + id + ".js";
      s.onload = s.onerror = function () { if (--faltan === 0) fin(); };
      document.body.appendChild(s);
    });
  }

  /* ---------- Lista y reproducción ---------- */
  // Sin tildes ni mayúsculas, para buscar
  function llano(s) { return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
  // Favoritas primero; dentro de cada grupo se respeta el orden en que se añadieron
  function ordenadas() { return lista.filter(function (e) { return e.fav; }).concat(lista.filter(function (e) { return !e.fav; })); }
  function pintar() {
    $("lista").innerHTML = "";
    var q = llano($("filtro").value.trim());
    var visibles = ordenadas().filter(function (e) { return llano(e.nombre + " " + (e.nota || "")).indexOf(q) >= 0; });
    $("filtro").hidden = !lista.length;
    $("vacio").hidden = !(lista.length && !visibles.length);
    visibles.forEach(function (e) {
      var i = lista.indexOf(e);
      var li = nodo("li", "fila" + (actual && actual.url === e.url ? " actual" : ""));
      var b = nodo("button"); b.appendChild(nodo("b", "", e.nombre)); b.appendChild(nodo("span", "", e.nota || "Online"));
      b.onclick = function () { sintonizar(e); };
      var m = nodo("button", "mas", "•••"); m.setAttribute("aria-label", t("editar") + " " + e.nombre);
      m.onclick = function () { abrirFormulario(i); };
      var f = nodo("button", "fav" + (e.fav ? " si" : ""), e.fav ? "★" : "☆");
      f.setAttribute("aria-label", t("favorita") + " " + e.nombre); f.setAttribute("aria-pressed", !!e.fav);
      f.onclick = function () { e.fav = !e.fav; guardar(); pintar(); };
      li.appendChild(b); li.appendChild(f); li.appendChild(m); $("lista").appendChild(li);
    });
    $("nombre").textContent = actual ? actual.nombre : t("elige");
    $("bPlay").textContent = quiere ? "■" : "▶";
  }
  function sintonizar(e) { actual = e; quiere = true; reintentos = 0; arrancar(); pintar(); }
  function arrancar() {
    clearTimeout(reloj); estado("conectando", "conectando");
    audio.src = actual.url;
    var p = audio.play();
    if (p) p.catch(function (err) {
      if (err.name === "AbortError") return;
      if (err.name === "NotAllowedError") { quiere = false; estado("pulsa", "parado"); pintar(); } else fallo();
    });
    reloj = setTimeout(fallo, 20000);
    if ("mediaSession" in navigator) navigator.mediaSession.metadata =
      new MediaMetadata({ title: actual.nombre, artist: actual.nota || "Radio K", artwork: [{ src: "icon-512.png", sizes: "512x512", type: "image/png" }] });
  }
  function parar() {
    quiere = false; clearTimeout(reloj); audio.pause(); audio.removeAttribute("src"); audio.load();
    estado("parada", "parado"); pintar();
  }
  function fallo() {
    if (!quiere) return;
    clearTimeout(reloj);
    if (reintentos++ < 4) { estado("reconectando", "conectando"); reloj = setTimeout(arrancar, 3000); }
    else { quiere = false; estado("sinsenal", "error"); pintar(); }
  }
  audio.addEventListener("playing", function () { clearTimeout(reloj); reintentos = 0; estado("directo", "sonando"); });
  audio.addEventListener("waiting", function () { if (quiere) { estado("cargando", "conectando"); clearTimeout(reloj); reloj = setTimeout(fallo, 20000); } });
  audio.addEventListener("error", fallo);
  audio.addEventListener("ended", fallo);
  audio.addEventListener("pause", function () {
    if (quiere && audio.paused && audio.readyState > 2 && !audio.ended) { quiere = false; clearTimeout(reloj); estado("pausa", "parado"); pintar(); }
  });
  function alternar() { if (quiere) parar(); else if (actual || lista[0]) sintonizar(actual || ordenadas()[0]); }
  function saltar(paso) {
    if (!lista.length) return;
    var orden = ordenadas();
    var i = orden.findIndex(function (e) { return actual && e.url === actual.url; });
    sintonizar(orden[(i + paso + orden.length) % orden.length]);
  }
  $("bPlay").onclick = alternar;
  if ("mediaSession" in navigator) {
    var acciones = { play: function () { if (actual) sintonizar(actual); }, pause: parar,
      nexttrack: function () { saltar(1); }, previoustrack: function () { saltar(-1); } };
    Object.keys(acciones).forEach(function (k) { try { navigator.mediaSession.setActionHandler(k, acciones[k]); } catch (e) {} });
  }
  try { navigator.audioSession.type = "playback"; } catch (e) {}

  /* ---------- Hojas ---------- */
  function abrir(id) { $(id).classList.add("abierta"); $("velo").hidden = false; }
  function cerrar() {
    document.querySelectorAll("section.hoja").forEach(function (h) { h.classList.remove("abierta"); });
    $("velo").hidden = true; if (document.activeElement) document.activeElement.blur();
  }
  function abrirFormulario(i) {
    editando = i;
    var e = lista[i] || {};
    $("tAnadir").textContent = t(i < 0 ? "anadir" : "editar");
    $("fBuscar").hidden = i >= 0;
    $("q").value = ""; $("resultados").innerHTML = "";
    $("n").value = e.nombre || ""; $("u").value = e.url || ""; $("d").value = e.nota || "";
    var viejo = $("borrar"); if (viejo) viejo.remove();
    if (i >= 0) {
      var b = nodo("button", "cerrar", t("borrar")); b.id = "borrar"; b.type = "button"; b.style.color = "#ff9d8f";
      b.onclick = function () {
        if (!confirm(t("seguro").replace("{n}", e.nombre))) return;
        if (actual && actual.url === e.url) { parar(); actual = null; }
        lista.splice(i, 1); guardar(); pintar(); cerrar();
      };
      $("fManual").appendChild(b);
    }
    abrir("hAnadir");
  }
  $("bAnadir").onclick = function () { abrirFormulario(-1); };
  $("bAjustes").onclick = function () { abrir("hAjustes"); };
  $("velo").onclick = cerrar;
  document.querySelectorAll("section.hoja > .cerrar").forEach(function (b) { b.onclick = cerrar; });
  function anadir(e) {
    if (lista.some(function (x) { return x.url === e.url; })) return alert(t("repetida"));
    lista.push(e); guardar(); pintar(); cerrar();
  }
  $("fManual").onsubmit = function (ev) {
    ev.preventDefault();
    var e = { nombre: $("n").value.trim(), url: $("u").value.trim(), nota: $("d").value.trim() };
    if (!e.nombre || !/^https:\/\/.+/i.test(e.url)) return alert(t("falta"));
    if (editando < 0) return anadir(e);
    var sonaba = actual && actual.url === lista[editando].url;
    e.fav = !!lista[editando].fav;
    lista[editando] = e; guardar(); cerrar();
    if (sonaba && quiere) sintonizar(e); else { if (sonaba) actual = e; pintar(); }
  };
  var SERVIDORES = ["de1", "de2", "fi1"];
  function consultar(texto, n) {
    return fetch("https://" + SERVIDORES[n] + ".api.radio-browser.info/json/stations/search?limit=30&hidebroken=true&is_https=true&order=clickcount&reverse=true&name=" + encodeURIComponent(texto))
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .catch(function (err) { if (n + 1 < SERVIDORES.length) return consultar(texto, n + 1); throw err; });
  }
  $("fBuscar").onsubmit = function (ev) {
    ev.preventDefault();
    var texto = $("q").value.trim(), ul = $("resultados");
    if (!texto) return;
    $("q").blur(); ul.textContent = t("buscando");
    consultar(texto, 0).then(function (res) {
      res = res.filter(function (s) { return /^https:/i.test(s.url_resolved || ""); });
      res.sort(function (a, b) { return (b.countrycode === "ES") - (a.countrycode === "ES"); });
      ul.innerHTML = "";
      if (!res.length) { ul.textContent = t("nada"); return; }
      res.forEach(function (s) {
        var li = nodo("li"), b = nodo("button"); b.type = "button";
        b.appendChild(nodo("div", "", s.name.trim()));
        b.appendChild(nodo("div", "sub", [s.state || s.country, s.codec].filter(Boolean).join(" · ")));
        b.lastChild.style.margin = "0";
        b.onclick = function () { anadir({ nombre: s.name.trim(), url: s.url_resolved, nota: s.state || s.country }); };
        li.appendChild(b); ul.appendChild(li);
      });
    }).catch(function () { ul.textContent = t("sinred"); });
  };

  /* ---------- Copia de seguridad ---------- */
  $("filtro").oninput = pintar;
  $("bCopiar").onclick = function () {
    var nombre = "radio-k-copia-" + new Date().toISOString().slice(0, 10) + ".txt";
    var texto = JSON.stringify({ app: "Radio K", emisoras: lista }, null, 2);
    var archivo = new File([texto], nombre, { type: "text/plain" });
    // En el iPhone se abre el menú Compartir, con "Guardar en Archivos"
    if (navigator.canShare && navigator.canShare({ files: [archivo] })) {
      navigator.share({ files: [archivo] }).catch(function (err) { if (err.name !== "AbortError") descargar(archivo); });
    } else descargar(archivo);
  };
  function descargar(archivo) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(archivo); a.download = archivo.name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 10000);
  }
  $("bRecuperar").onclick = function () { $("fichero").value = ""; $("fichero").click(); };
  $("fichero").onchange = function () {
    var archivo = this.files[0];
    if (!archivo) return;
    var lector = new FileReader();
    lector.onload = function () {
      var datos;
      try { datos = JSON.parse(lector.result).emisoras; } catch (e) {}
      if (!Array.isArray(datos)) return alert(t("copiamala"));
      var nuevas = 0;
      // Se añade lo que falta; no se borra nada de lo que ya hay
      datos.forEach(function (x) {
        if (!x || typeof x.nombre !== "string" || typeof x.url !== "string" || !/^https:\/\/.+/i.test(x.url)) return;
        var ya = lista.find(function (y) { return y.url === x.url; });
        if (ya) { ya.fav = ya.fav || !!x.fav; return; }
        lista.push({ nombre: x.nombre, url: x.url, nota: typeof x.nota === "string" ? x.nota : "", fav: !!x.fav }); nuevas++;
      });
      guardar(); pintar(); alert(t("recuperadas").replace("{n}", nuevas));
    };
    lector.readAsText(archivo);
  };

  /* ---------- Arranque ---------- */
  var quitado = false;
  function quitarSplash() {
    if (quitado) return;
    quitado = true; $("splash").classList.add("fuera");
    setTimeout(function () { var s = $("splash").querySelector("svg"); if (s) s.remove(); }, 800);
  }
  // Splash del tema elegido: se muestra cuando su imagen ya está cargada
  function ponerSplash() {
    var def = window.TEMAS[tema], img = new Image(), hecho = false;
    function mostrar() {
      if (hecho || quitado || !def) return;
      hecho = true;
      $("splash").insertAdjacentHTML("afterbegin", def.splash);
      $("splash").classList.add("listo");
      setTimeout(quitarSplash, 3400);
    }
    if (!def) return quitarSplash();
    img.onload = img.onerror = mostrar; img.src = def.imagen;
  }
  $("splash").onclick = quitarSplash;
  setTimeout(quitarSplash, 8000);
  // Al pasar a segundo plano se detienen las animaciones (el audio sigue)
  document.addEventListener("visibilitychange", function () { document.body.classList.toggle("oculta", document.hidden); });
  estado("toca", "parado");
  traducir();
  cargarTemas(function () { ponerTema(leer("radioK.tema")); opciones(); ponerSplash(); });
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () {});
})();
