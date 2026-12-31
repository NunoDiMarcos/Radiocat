(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var audio = $("audio"), CLAVE = "radioDeluxe.ios.v1";
  var lista, actual = null, quiere = false, reintentos = 0, reloj = null, editando = -1, claveEstado = "toca", idioma, tema;

  // La copia de pruebas (dirección con "pruebas") guarda sus datos aparte
  var PREF = /pruebas/i.test(location.pathname) ? "pruebas." : "";
  function leer(k) { try { return localStorage.getItem(PREF + k); } catch (e) { return null; } }
  function escribir(k, v) { try { localStorage.setItem(PREF + k, v); return true; } catch (e) { return false; } }
  if (PREF) {
    document.title = "K Pruebas";
    document.querySelector('meta[name="apple-mobile-web-app-title"]').content = "K Pruebas";
    document.querySelector(".version").textContent += " · PRUEBAS";
  }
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
    claveEstado = clave; $("estado").textContent = $("vEstado").textContent = t(clave);
    ["parado", "conectando", "sonando", "error"].forEach(function (f) { document.body.classList.toggle(f, f === fase); });
    if (fase !== "conectando") callarDial();
    verFallo(clave === "sinsenal");
    medir();
  }

  /* ---------- Idioma ---------- */
  function traducir() {
    document.documentElement.lang = idioma;
    document.querySelectorAll("[data-t]").forEach(function (el) { el.textContent = t(el.dataset.t); });
    document.querySelectorAll("[data-ph]").forEach(function (el) { el.placeholder = t(el.dataset.ph); });
    document.querySelectorAll("[data-aria]").forEach(function (el) { el.setAttribute("aria-label", t(el.dataset.aria)); });
    $("ayuda").innerHTML = t("ayuda");
    document.querySelectorAll(".firma").forEach(function (p) { p.textContent = window.CREADOR ? t("creado") + " " + window.CREADOR : ""; });
    $("estado").textContent = $("vEstado").textContent = t(claveEstado);
    pintar(); opciones();
    if (!$("tuto").hidden) verPaso();
    seccionActual();
  }
  function seccionActual() { var s = document.querySelector(".seccion:not([hidden])"); $("tAjustes").textContent = t(s ? { ayuda: "instrucciones", copia: "copia", aspecto: "aspecto", acerca: "acerca" }[s.dataset.sec] : "ajustes"); }
  function opciones() {
    function rellenar(id, items, activo, alElegir) {
      $(id).innerHTML = "";
      items.forEach(function (it) {
        var b = nodo("button", it[0] === activo ? "si" : "", it[1]); b.type = "button";
        b.onclick = function () { alElegir(it[0]); }; $(id).appendChild(b);
      });
    }
    rellenar("opIdioma", [["es", "Español"], ["en", "English"]], idioma, function (v) { idioma = v; escribir("radioK.idioma", v); traducir(); });
    rellenar("opSonido", [["1", t("si")], ["0", t("no")]], sonido ? "1" : "0", function (v) { sonido = v === "1"; escribir("radioK.sonido", v); opciones(); if (sonido) sonarDial(); });
    var corrido = $("opTema").scrollLeft;
    rellenar("opTema", window.LISTA_TEMAS.filter(function (id) { return window.TEMAS[id]; })
      .map(function (id) { return [id, window.TEMAS[id].nombre[idioma]]; }), tema, function (v) { ponerTema(v); escribir("radioK.tema", v); opciones(); });
    Array.prototype.forEach.call($("opTema").children, function (b, n) {
      var img = new Image(); img.alt = ""; img.src = "mini-" + window.LISTA_TEMAS.filter(function (id) { return window.TEMAS[id]; })[n] + ".jpg";
      b.insertBefore(img, b.firstChild);
    });
    $("opTema").scrollLeft = corrido;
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
    var estilo = def.vu || { walkman: "agujas", monaco: "agujas", nube: "neon", pr: "neon" }[tema] || "faroles";
    document.body.dataset.tema = tema; document.body.dataset.vu = estilo; montarVu(estilo);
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
  function ordenadas() { return lista.slice(); }
  if (!leer("radioK.ordenado")) {
    lista = lista.filter(function (e) { return e.fav; }).concat(lista.filter(function (e) { return !e.fav; }));
    if (escribir(CLAVE, JSON.stringify(lista))) escribir("radioK.ordenado", "1");
  }
  // Logo de la emisora; si no hay o no carga, sus iniciales
  function logoValido(u) { return typeof u === "string" && /^(https:\/\/|data:image\/)/i.test(u); }
  function ponerLogo(caja, e) {
    var palabras = String(e.nombre || "").trim().split(/\s+/);
    caja.textContent = ((palabras[0] || "").charAt(0) + (palabras[1] || "").charAt(0)).toUpperCase() || "♪";
    if (!logoValido(e.logo)) return;
    var img = new Image(); img.alt = ""; img.draggable = false;
    img.onload = function () { caja.textContent = ""; caja.appendChild(img); };
    img.src = e.logo;
  }
  var soloFav = leer("radioK.solofav") === "1";
  function verFavoritas(si) { soloFav = si; escribir("radioK.solofav", si ? "1" : "0"); pintar(); }
  function pintar() {
    if (arrastre) return;
    $("lista").innerHTML = "";
    var q = llano($("filtro").value.trim());
    var favs = lista.filter(function (e) { return e.fav; }).length;
    $("vistas").hidden = !lista.length;
    $("vTodas").className = soloFav ? "" : "si"; $("vFav").className = soloFav ? "si" : "";
    $("vFav").textContent = "★ " + favs; $("vFav").setAttribute("aria-label", t("favoritas") + ": " + favs);
    var visibles = ordenadas().filter(function (e) { return !soloFav || e.fav; }).filter(function (e) { return llano(e.nombre + " " + (e.nota || "")).indexOf(q) >= 0; });
    $("filtro").hidden = !lista.length;
    $("vacio").hidden = !(lista.length && !visibles.length);
    $("vacio").textContent = t(soloFav && !favs ? "sinfav" : "nocoincide");
    visibles.forEach(function (e) {
      var i = lista.indexOf(e);
      var li = nodo("li", "fila" + (actual && actual.url === e.url ? " actual" : ""));
      var b = nodo("button"), logo = nodo("span", "logo"), texto = nodo("span", "datos"); ponerLogo(logo, e);
      texto.appendChild(nodo("b", "", e.nombre)); texto.appendChild(nodo("span", "", e.nota || "Online"));
      b.appendChild(logo); b.appendChild(texto); li._e = e;
      b.onclick = function () { tocar(e); };
      var m = nodo("button", "mas", "•••"); m.setAttribute("aria-label", t("editar") + " " + e.nombre);
      m.onclick = function () { abrirFormulario(i); };
      var f = nodo("button", "fav" + (e.fav ? " si" : ""), e.fav ? "★" : "☆");
      f.setAttribute("aria-label", t("favorita") + " " + e.nombre); f.setAttribute("aria-pressed", !!e.fav);
      f.onclick = function () { e.fav = !e.fav; guardar(); pintar(); };
      li.appendChild(b); li.appendChild(f); li.appendChild(m); $("lista").appendChild(li);
    });
    $("nombre").textContent = actual ? actual.nombre : t("elige");
    $("vNombre").textContent = $("nombre").textContent;
    $("bPlay").textContent = $("vPlay").textContent = quiere ? "■" : "▶";
    marcarPruebas();
  }
  function sintonizar(e) { actual = e; escribir("radioK.ultima", e.url); quiere = true; reintentos = 0; arrancar(); pintar(); }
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
    var orden = ordenadas().filter(function (e) { return !soloFav || e.fav; });
    if (!orden.length) orden = ordenadas();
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

  // Al elegir otra emisora con el dedo suena un "sintonizando" mientras conecta
  function tocar(e) { var otra = !actual || actual.url !== e.url || !quiere; sintonizar(e); if (otra) sonarDial(); }
  var ctx = null, dial = null, sonido = leer("radioK.sonido") !== "0";
  function sonarDial() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!sonido || !AC) return;
    try {
      callarDial();
      ctx = ctx || new AC(); ctx.resume();
      var t0 = ctx.currentTime, dura = .7, salida = ctx.createGain();
      salida.gain.setValueAtTime(0, t0); salida.gain.linearRampToValueAtTime(.16, t0 + .04);
      salida.gain.setValueAtTime(.16, t0 + dura - .2); salida.gain.linearRampToValueAtTime(0, t0 + dura);
      salida.connect(ctx.destination);
      var buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dura), ctx.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (.55 + .45 * Math.sin(i / 900));
      var ruido = ctx.createBufferSource(), filtro = ctx.createBiquadFilter(); ruido.buffer = buf;
      filtro.type = "bandpass"; filtro.Q.value = 1.4;
      filtro.frequency.setValueAtTime(500, t0); filtro.frequency.exponentialRampToValueAtTime(3400, t0 + .35); filtro.frequency.exponentialRampToValueAtTime(1200, t0 + dura);
      ruido.connect(filtro); filtro.connect(salida);
      var pito = ctx.createOscillator(), vol = ctx.createGain(); vol.gain.value = .28;
      pito.frequency.setValueAtTime(2200, t0); pito.frequency.exponentialRampToValueAtTime(380, t0 + .3); pito.frequency.exponentialRampToValueAtTime(1150, t0 + .6);
      pito.connect(vol); vol.connect(salida);
      ruido.start(t0); pito.start(t0); pito.stop(t0 + dura);
      var yo = dial = { salida: salida, empezado: Date.now() };
      ruido.onended = function () { salida.disconnect(); if (dial === yo) dial = null; if (!dial) ctx.suspend(); };
    } catch (e) {}
  }
  // Se apaga en cuanto entra la radio (dejando oír al menos un instante)
  function callarDial() {
    if (!dial) return;
    var g = dial.salida.gain, queda = Math.max(0, .25 - (Date.now() - dial.empezado) / 1000), t0 = ctx.currentTime;
    try { g.cancelScheduledValues(t0); g.setValueAtTime(g.value, t0 + queda); g.linearRampToValueAtTime(0, t0 + queda + .12); } catch (e) {}
  }

  /* ---------- Aviso cuando una radio falla ---------- */
  function verFallo(si) {
    $("fallo").hidden = !(si && actual);
    if ($("fallo").hidden) return;
    $("fTitulo").textContent = t("nosuena").replace("{n}", actual.nombre);
    $("fTexto").textContent = t(navigator.onLine === false ? "sininternet" : "nocontesta");
  }
  $("fReintentar").onclick = function () { if (actual) tocar(actual); };
  $("fCerrar").onclick = function () { verFallo(false); };
  $("fBuscarOtro").onclick = function () {
    var nombre = actual ? actual.nombre : "";
    verFallo(false); salirGato(); abrirFormulario(-1); $("q").value = nombre; buscar();
  };

  /* ---------- Vúmetro (simulado: no mide el sonido real) ---------- */
  var piezas = [], nivel = [0, 0], meta = [0, 0], cuadro = null, proximo = 0;
  var quieto = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function montarVu(estilo) {
    var n = estilo === "agujas" ? 2 : estilo === "neon" ? 24 : 11, html = "";
    for (var i = 0; i < n; i++) html += estilo === "agujas" ? '<div class="dial"><u></u><em>' + (i ? "R" : "L") + "</em><s></s></div>" : "<i></i>";
    $("vu").innerHTML = html;
    piezas = Array.prototype.slice.call($("vu").querySelectorAll(estilo === "agujas" ? ".dial" : "i"));
    pintarVu();
  }
  function pintarVu() {
    var chicas = $("eq").children, n = piezas.length;
    function poner(el, v) { el.style.setProperty("--n", Math.max(0, Math.min(1, v)).toFixed(3)); }
    piezas.forEach(function (p, i) {
      if (n === 2) return poner(p, nivel[i]);
      var centro = 1 - Math.abs(i - (n - 1) / 2) / n, onda = .75 + .25 * Math.sin(Date.now() / 130 + i * 1.7);
      poner(p, nivel[i < n / 2 ? 0 : 1] * centro * onda * 1.25);
    });
    for (var k = 0; k < chicas.length; k++) poner(chicas[k], nivel[k % 2] * (.7 + .3 * Math.sin(Date.now() / 110 + k * 2)) * 1.15);
  }
  function animar(ahora) {
    cuadro = null;
    var suena = document.body.classList.contains("sonando") && !document.hidden;
    if (ahora > proximo) {
      proximo = ahora + 90 + Math.random() * 110;
      var golpe = Math.random() < .22 ? .3 : 0;
      meta = suena ? [.28 + Math.random() * .45 + golpe, .28 + Math.random() * .45 + golpe] : [0, 0];
    }
    if (!suena) meta = [0, 0];
    nivel = nivel.map(function (v, i) { return v + (meta[i] - v) * (meta[i] > v ? .35 : .12); });
    pintarVu();
    if (suena || nivel[0] + nivel[1] > .02) cuadro = requestAnimationFrame(animar);
    else { nivel = [0, 0]; pintarVu(); }
  }
  function medir() {
    if (quieto) { nivel = document.body.classList.contains("sonando") ? [.55, .55] : [0, 0]; return pintarVu(); }
    if (!cuadro) cuadro = requestAnimationFrame(animar);
  }
  document.addEventListener("visibilitychange", medir);

  /* ---------- Tutorial ---------- */
  var paso = 0, ICONOS = ["▶", "＋", "✋", "⛶"];
  function verPaso() {
    var p = t("pasos")[paso];
    $("tutoImg").src = "mini-" + tema + ".jpg";
    $("tutoIcono").textContent = ICONOS[paso];
    $("tutoTitulo").textContent = p[0]; $("tutoTexto").textContent = p[1];
    $("tutoSig").textContent = t(paso === ICONOS.length - 1 ? "empezar" : "siguiente");
    $("tutoPuntos").innerHTML = ICONOS.map(function (x, i) { return "<i" + (i === paso ? ' class="si"' : "") + "></i>"; }).join("");
  }
  function tutorial() { paso = 0; verPaso(); $("tuto").hidden = false; }
  function finTutorial() { $("tuto").hidden = true; escribir("radioK.tuto", "1"); }
  $("tutoSig").onclick = function () { if (paso < ICONOS.length - 1) { paso++; verPaso(); } else finTutorial(); };
  $("tutoSaltar").onclick = finTutorial;

  /* ---------- Hojas ---------- */
  function abrir(id) { $(id).classList.add("abierta"); $("velo").hidden = false; }
  function cerrar() {
    document.querySelectorAll("section.hoja").forEach(function (h) { h.classList.remove("abierta"); });
    $("velo").hidden = true; $("velo").classList.remove("claro"); if (document.activeElement) document.activeElement.blur();
  }
  function abrirFormulario(i) {
    editando = i;
    var e = lista[i] || {};
    $("tAnadir").textContent = t(i < 0 ? "anadir" : "editar");
    $("fBuscar").hidden = i >= 0;
    $("q").value = ""; $("resultados").innerHTML = "";
    $("n").value = e.nombre || ""; $("u").value = e.url || ""; $("d").value = e.nota || "";
    var viejo = $("borrar"); if (viejo) viejo.remove();
    logoNuevo = e.logo || ""; verLogo();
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
  function seccion(id) {
    $("menu").hidden = !!id; $("bVolver").hidden = !id;
    document.querySelectorAll(".seccion").forEach(function (s) { s.hidden = s.dataset.sec !== id; });
    $("tAjustes").textContent = t(id ? { ayuda: "instrucciones", copia: "copia", aspecto: "aspecto", acerca: "acerca" }[id] : "ajustes");
    $("hAjustes").scrollTop = 0;
  }
  document.querySelectorAll("#menu [data-sec]").forEach(function (b) { b.onclick = function () { seccion(b.dataset.sec); }; });
  $("mTuto").onclick = function () { cerrar(); tutorial(); };
  $("bAjustes").onclick = function () { seccion(""); abrir("hAjustes"); };
  $("velo").onclick = cerrar;
  // Selector de temas: panel bajo, encima del reproductor, para ver el cambio al momento
  function colocarTemas() { $("hTemas").style.bottom = "calc(env(safe-area-inset-bottom) + " + ($("player").offsetHeight + 22) + "px)"; }
  $("bPintar").onclick = $("bTemas").onclick = function () {
    cerrar(); window.scrollTo(0, 0); colocarTemas(); abrir("hTemas"); $("velo").classList.add("claro");
    var si = $("opTema").querySelector(".si"); if (si) $("opTema").scrollLeft = si.offsetLeft - 120;
  };
  if (window.ResizeObserver) new ResizeObserver(colocarTemas).observe($("player"));
  document.querySelectorAll("section.hoja > .cerrar").forEach(function (b) { b.onclick = cerrar; });
  $("bVolver").onclick = function () { seccion(""); };
  function anadir(e) {
    if (lista.some(function (x) { return x.url === e.url; })) return alert(t("repetida"));
    lista.push(e); soloFav = false; guardar(); pintar(); cerrar();
  }
  // Logo elegido a mano: se recorta en cuadrado y se guarda pequeño
  var logoNuevo = "";
  function verLogo() { ponerLogo($("vistaLogo"), { nombre: $("n").value, logo: logoNuevo }); $("bSinLogo").hidden = !logoNuevo; }
  $("n").oninput = verLogo;
  $("bLogo").onclick = function () { $("fLogo").value = ""; $("fLogo").click(); };
  $("bSinLogo").onclick = function () { logoNuevo = ""; verLogo(); };
  $("fLogo").onchange = function () {
    var archivo = this.files[0];
    if (!archivo) return;
    var img = new Image(), url = URL.createObjectURL(archivo);
    img.onload = function () {
      var c = document.createElement("canvas"), lado = Math.min(img.width, img.height);
      c.width = c.height = 128;
      c.getContext("2d").drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, 128, 128);
      logoNuevo = c.toDataURL("image/png");
      if (logoNuevo.length > 40000) logoNuevo = c.toDataURL("image/jpeg", .85);
      URL.revokeObjectURL(url); verLogo();
    };
    img.onerror = function () { URL.revokeObjectURL(url); alert(t("logomal")); };
    img.src = url;
  };
  $("fManual").onsubmit = function (ev) {
    ev.preventDefault();
    var e = { nombre: $("n").value.trim(), url: $("u").value.trim(), nota: $("d").value.trim() };
    if (logoNuevo) e.logo = logoNuevo;
    if (!e.nombre || !/^https:\/\/.+/i.test(e.url)) return alert(t("falta"));
    if (editando < 0) return anadir(e);
    var sonaba = actual && actual.url === lista[editando].url;
    e.fav = !!lista[editando].fav;
    lista[editando] = e; guardar(); cerrar();
    if (sonaba && quiere) sintonizar(e); else { if (sonaba) actual = e; pintar(); }
  };
  /* ---------- Buscador online (radio-browser) ---------- */
  var SERVIDORES = ["de1", "fi1", "de2", "nl1", "all"], turno = 0, espera = null;
  function pedir(servidor, texto) {
    var corte = new AbortController(), t0 = setTimeout(function () { corte.abort(); }, 9000);
    return fetch("https://" + servidor + ".api.radio-browser.info/json/stations/search?limit=40&hidebroken=true&is_https=true&order=clickcount&reverse=true&name=" + encodeURIComponent(texto), { signal: corte.signal })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .finally(function () { clearTimeout(t0); });
  }
  // Se pregunta a todos a la vez y vale el primero que conteste
  function consultar(texto) { return Promise.any(SERVIDORES.map(function (s) { return pedir(s, texto); })); }
  function aviso(clave, texto) {
    var ul = $("resultados"); ul.innerHTML = "";
    ul.appendChild(nodo("li", "aviso", t(clave)));
    if (clave === "buscando") return;
    var li = nodo("li", "opciones");
    var r = nodo("button", "", t("reintentar")); r.type = "button"; r.onclick = function () { buscar(); };
    var g = nodo("a", "", t("google")); g.target = "_blank"; g.rel = "noopener";
    g.href = "https://www.google.com/search?q=" + encodeURIComponent(texto + " radio url streaming directo");
    li.appendChild(r); li.appendChild(g); ul.appendChild(li);
  }
  function marcarPruebas() {
    document.querySelectorAll("#resultados .probar").forEach(function (b) {
      var si = quiere && actual && actual.url === b.dataset.url;
      b.textContent = si ? "■" : "▶"; b.setAttribute("aria-label", t(si ? "parar" : "escuchar"));
    });
  }
  function buscar() {
    clearTimeout(espera);
    var texto = $("q").value.trim(), n = ++turno;
    if (texto.length < 2) { $("resultados").innerHTML = ""; return; }
    aviso("buscando", texto);
    consultar(texto).then(function (res) {
      if (n !== turno) return;
      var vistas = {};
      res = res.filter(function (s) { var u = s.url_resolved || ""; if (!/^https:/i.test(u) || vistas[u]) return false; return (vistas[u] = true); });
      res.sort(function (a, b) { return (b.countrycode === "ES") - (a.countrycode === "ES"); });
      if (!res.length) return aviso("nada", texto);
      var ul = $("resultados"); ul.innerHTML = "";
      res.forEach(function (s) {
        var e = { nombre: s.name.trim(), url: s.url_resolved, nota: s.state || s.country || "" };
        if (/^https:/i.test(s.favicon || "")) e.logo = s.favicon;
        var li = nodo("li", "resultado"), info = nodo("div", "info");
        info.appendChild(nodo("b", "", e.nombre)); info.appendChild(nodo("span", "", [e.nota, s.codec].filter(Boolean).join(" · ")));
        var p = nodo("button", "probar"); p.type = "button"; p.dataset.url = e.url;
        p.onclick = function () { if (quiere && actual && actual.url === e.url) parar(); else tocar(e); };
        var mas = nodo("button", "sumar", "＋ " + t("sumar")); mas.type = "button";
        mas.onclick = function () { anadir(e); };
        li.appendChild(p); li.appendChild(info); li.appendChild(mas); ul.appendChild(li);
      });
      marcarPruebas();
    }).catch(function () { if (n === turno) aviso("sinred", texto); });
  }
  $("fBuscar").onsubmit = function (ev) { ev.preventDefault(); $("q").blur(); buscar(); };
  // Busca solo al dejar de escribir, sin tener que pulsar nada
  $("q").oninput = function () { clearTimeout(espera); espera = setTimeout(buscar, 700); };
  ["COPE", "Cadena SER", "Onda Cero", "RNE", "Los 40", "Cadena 100"].forEach(function (nombre) {
    var b = nodo("button", "", nombre); b.type = "button";
    b.onclick = function () { $("q").value = nombre; $("q").blur(); buscar(); };
    $("rapidas").appendChild(b);
  });

  /* ---------- Ordenar: mantener pulsada una tarjeta y moverla ---------- */
  var arrastre = null, pulsacion = null, sinClic = false;
  function empezar(li, x, y) {
    var r = li.getBoundingClientRect();
    arrastre = { li: li, dx: x - r.left, dy: y - r.top, x: x, y: y, reloj: setInterval(rodar, 30) };
    sinClic = true; li.classList.add("arrastrando"); $("lista").classList.add("ordenando");
    if (navigator.vibrate) navigator.vibrate(30);
  }
  function seguir() {
    var a = arrastre, li = a.li;
    var debajo = document.elementFromPoint(a.x, a.y), otro = debajo && debajo.closest("#lista .fila");
    if (otro && otro !== li) {
      // Se mueven las demás, nunca la que se arrastra: así no se pierde el dedo
      var despues = li.compareDocumentPosition(otro) & Node.DOCUMENT_POSITION_FOLLOWING;
      if (despues) { while (li.nextSibling) { var s = li.nextSibling; li.parentNode.insertBefore(s, li); if (s === otro) break; } }
      else { var ref = li.nextSibling; while (li.previousSibling) { var p = li.previousSibling; li.parentNode.insertBefore(p, ref); ref = p; if (p === otro) break; } }
    }
    li.style.transform = "";
    var r = li.getBoundingClientRect();
    li.style.transform = "translate(" + (a.x - a.dx - r.left) + "px," + (a.y - a.dy - r.top) + "px) scale(1.04)";
  }
  // Cerca del borde, la lista se desplaza sola
  function rodar() {
    var ul = $("lista"), r = ul.getBoundingClientRect(), antes = ul.scrollTop;
    if (arrastre.y > r.bottom - 34) ul.scrollTop += 7; else if (arrastre.y < r.top + 34) ul.scrollTop -= 7;
    if (ul.scrollTop !== antes) seguir();
  }
  function soltar() {
    clearTimeout(pulsacion && pulsacion.reloj); pulsacion = null;
    if (!arrastre) return;
    clearInterval(arrastre.reloj);
    var nuevas = Array.prototype.map.call($("lista").children, function (li) { return li._e; });
    // Con filtro o en favoritas, solo se reordenan los huecos de las que se ven
    var huecos = nuevas.map(function (e) { return lista.indexOf(e); }).sort(function (a, b) { return a - b; });
    huecos.forEach(function (i, n) { lista[i] = nuevas[n]; });
    arrastre = null; $("lista").classList.remove("ordenando"); guardar(); pintar();
    setTimeout(function () { sinClic = false; }, 350);
  }
  function abajo(ev, x, y) {
    var li = ev.target.closest(".fila");
    if (!li || ev.target.closest(".fav, .mas") || arrastre) return;
    sinClic = false;
    pulsacion = { x: x, y: y, reloj: setTimeout(function () { pulsacion = null; empezar(li, x, y); }, 420) };
  }
  function mover(ev, x, y) {
    if (arrastre) { ev.preventDefault(); arrastre.x = x; arrastre.y = y; seguir(); }
    else if (pulsacion && Math.abs(x - pulsacion.x) + Math.abs(y - pulsacion.y) > 10) { clearTimeout(pulsacion.reloj); pulsacion = null; }
  }
  var zona = $("lista"), ultimoToque = 0;
  zona.addEventListener("touchstart", function (ev) { ultimoToque = Date.now(); if (ev.touches.length === 1) abajo(ev, ev.touches[0].clientX, ev.touches[0].clientY); }, { passive: true });
  zona.addEventListener("touchmove", function (ev) { mover(ev, ev.touches[0].clientX, ev.touches[0].clientY); }, { passive: false });
  zona.addEventListener("touchend", soltar);
  zona.addEventListener("touchcancel", soltar);
  zona.addEventListener("mousedown", function (ev) { if (ev.button === 0 && Date.now() - ultimoToque > 800) abajo(ev, ev.clientX, ev.clientY); });
  document.addEventListener("mousemove", function (ev) { mover(ev, ev.clientX, ev.clientY); });
  document.addEventListener("mouseup", soltar);
  zona.addEventListener("contextmenu", function (ev) { ev.preventDefault(); });
  zona.addEventListener("click", function (ev) { if (sinClic) { ev.stopPropagation(); ev.preventDefault(); sinClic = false; } }, true);

  /* ---------- Copia de seguridad ---------- */
  $("filtro").oninput = pintar;
  $("vTodas").onclick = function () { verFavoritas(false); };
  $("vFav").onclick = function () { verFavoritas(true); };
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
        if (ya) { ya.fav = ya.fav || !!x.fav; if (!ya.logo && logoValido(x.logo)) ya.logo = x.logo; return; }
        lista.push({ nombre: x.nombre, url: x.url, nota: typeof x.nota === "string" ? x.nota : "", fav: !!x.fav, logo: logoValido(x.logo) ? x.logo : undefined }); nuevas++;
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
    if (!leer("radioK.tuto")) tutorial();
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
  // Modo gato: K a pantalla completa con la radio que suena. La pantalla no se apaga mientras está abierto.
  var candado = null;
  function despierta() {
    if ($("visor").hidden || document.hidden || !navigator.wakeLock) return;
    navigator.wakeLock.request("screen").then(function (c) { if ($("visor").hidden) c.release(); else candado = c; }).catch(function () {});
  }
  function modoGato() { $("visorArte").innerHTML = window.TEMAS[tema].splash; $("visor").hidden = false; despierta(); }
  function salirGato() { $("visor").hidden = true; $("visorArte").innerHTML = ""; if (candado) { candado.release().catch(function () {}); candado = null; } }
  $("arte").onclick = $("bGato").onclick = modoGato;
  $("visorArte").onclick = $("vCerrar").onclick = salirGato;
  $("vPlay").onclick = alternar;
  document.addEventListener("visibilitychange", despierta);
  setTimeout(quitarSplash, 8000);
  // Al pasar a segundo plano se detienen las animaciones (el audio sigue)
  document.addEventListener("visibilitychange", function () { document.body.classList.toggle("oculta", document.hidden); });
  // La última emisora queda preparada: basta con dar al play
  var ultima = leer("radioK.ultima");
  actual = lista.find(function (e) { return e.url === ultima; }) || null;
  estado("toca", "parado");
  traducir();
  cargarTemas(function () { ponerTema(leer("radioK.tema")); opciones(); ponerSplash(); });
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () {});
})();
