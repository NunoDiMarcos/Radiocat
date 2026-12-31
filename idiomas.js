// Textos en los dos idiomas. Los temas no llevan textos, salvo su nombre.
window.IDIOMAS = {
  es: {
    elige: "Elige una emisora", toca: "Toca para escuchar", conectando: "Conectando…", directo: "En directo",
    reconectando: "Reconectando…", cargando: "Cargando…", parada: "Parada", pausa: "En pausa",
    sinsenal: "Sin señal. Revisa la dirección", pulsa: "Toca ▶ para escuchar",
    anadir: "Añadir emisora", editar: "Editar emisora", buscar: "Buscar por nombre…", porurl: "O añádela por su dirección",
    nombre: "Nombre", ciudad: "Ciudad (opcional)", guardar: "Guardar", cerrar: "Cerrar", borrar: "Borrar emisora",
    seguro: "¿Borrar {n}?", repetida: "Esa emisora ya está en tu lista", falta: "Pon un nombre y una dirección que empiece por https://",
    nada: "Sin resultados. Prueba con menos palabras.", buscando: "Buscando…", sinred: "No se puede conectar con el buscador.",
    nopudo: "No se ha podido guardar", ajustes: "Ajustes y ayuda", idioma: "Idioma", tema: "Tema", creado: "Creado por",
    filtrar: "Buscar en mis emisoras", nocoincide: "Ninguna emisora coincide.", favorita: "Favorita",
    copia: "Copia de seguridad", copiainfo: "Guarda tus emisoras y favoritas en un archivo.", copiar: "Guardar copia", recuperar: "Recuperar copia",
    copiamala: "Ese archivo no es una copia de Radio K.", recuperadas: "Copia recuperada. Emisoras añadidas: {n}",
    ayuda: "<h3>Añadir una radio (lo más fácil)</h3><ol><li>Toca <b>Añadir emisora</b>.</li><li>Escribe el nombre, por ejemplo <b>COPE</b>, y pulsa <b>Buscar</b> en el teclado.</li><li>Toca un resultado. Si no suena, prueba con otro.</li></ol><h3>Si no sale en el buscador</h3><p>Necesitas su <b>enlace de audio</b>. No vale la dirección de la página web.</p><ol><li>En Google busca: <b>nombre de la radio + url streaming</b>. También puedes mirar en <b>fmstream.org</b> o pedírselo a la propia emisora.</li><li>Mantén pulsado el enlace y elige <b>Copiar</b>.</li><li>Pruébalo pegándolo en Safari: si solo empieza a sonar, sin página con noticias ni menús, es el bueno.</li><li>Debe empezar por <b>https://</b>. Suele acabar en /stream, .mp3, .aac o .m3u8.</li><li>En Radio K: <b>Añadir emisora</b>, escribe el nombre, pega el enlace y toca <b>Guardar</b>.</li></ol><h3>Favoritas y buscador</h3><p>Toca la ☆ para que la emisora suba arriba. Usa la casilla de encima de la lista para encontrar las tuyas.</p><h3>Editar o borrar</h3><p>Toca los tres puntos.</p><h3>Copia de seguridad</h3><ol><li>En este menú toca <b>Guardar copia</b>.</li><li>Elige <b>Guardar en Archivos</b> y, mejor, <b>iCloud Drive</b>.</li><li>Para recuperarla, toca <b>Recuperar copia</b> y elige ese archivo.</li></ol><p>No se hace sola: guarda una nueva cuando añadas emisoras. Si borras la app sin copia, las pierdes.</p><h3>Instalar en el iPhone</h3><ol><li>Abre la app en <b>Safari</b>.</li><li><b>Compartir → Añadir a pantalla de inicio</b>.</li><li>Deja activado <b>Abrir como app web</b> si aparece.</li></ol>"
  },
  en: {
    elige: "Pick a station", toca: "Tap to listen", conectando: "Connecting…", directo: "Live",
    reconectando: "Reconnecting…", cargando: "Buffering…", parada: "Stopped", pausa: "Paused",
    sinsenal: "No signal. Check the address", pulsa: "Tap ▶ to listen",
    anadir: "Add station", editar: "Edit station", buscar: "Search by name…", porurl: "Or add it by address",
    nombre: "Name", ciudad: "City (optional)", guardar: "Save", cerrar: "Close", borrar: "Delete station",
    seguro: "Delete {n}?", repetida: "That station is already on your list", falta: "Enter a name and an address starting with https://",
    nada: "No results. Try fewer words.", buscando: "Searching…", sinred: "Can't reach the station finder.",
    nopudo: "Couldn't save", ajustes: "Settings & help", idioma: "Language", tema: "Theme", creado: "Created by",
    filtrar: "Search my stations", nocoincide: "No station matches.", favorita: "Favorite",
    copia: "Backup", copiainfo: "Save your stations and favorites to a file.", copiar: "Save backup", recuperar: "Restore backup",
    copiamala: "That file is not a Radio K backup.", recuperadas: "Backup restored. Stations added: {n}",
    ayuda: "<h3>Add a station (easiest way)</h3><ol><li>Tap <b>Add station</b>.</li><li>Type its name, for example <b>COPE</b>, and press <b>Search</b> on the keyboard.</li><li>Tap a result. If it does not play, try another.</li></ol><h3>If it is not found</h3><p>You need its <b>audio link</b>. The website address will not work.</p><ol><li>Search Google for <b>station name + stream url</b>. You can also check <b>fmstream.org</b> or ask the station.</li><li>Long-press the link and choose <b>Copy</b>.</li><li>Test it by pasting it into Safari: if it just starts playing, with no page of news or menus, it is the right one.</li><li>It must start with <b>https://</b>. It usually ends in /stream, .mp3, .aac or .m3u8.</li><li>In Radio K: <b>Add station</b>, type a name, paste the link and tap <b>Save</b>.</li></ol><h3>Favorites and search</h3><p>Tap ☆ to move a station to the top. Use the box above the list to find yours.</p><h3>Edit or delete</h3><p>Tap the three dots.</p><h3>Backup</h3><ol><li>In this menu tap <b>Save backup</b>.</li><li>Choose <b>Save to Files</b>, ideally <b>iCloud Drive</b>.</li><li>To restore it, tap <b>Restore backup</b> and pick that file.</li></ol><p>It is not automatic: save a new one after adding stations. If you delete the app without a backup, they are lost.</p><h3>Install on iPhone</h3><ol><li>Open the app in <b>Safari</b>.</li><li><b>Share → Add to Home Screen</b>.</li><li>Keep <b>Open as Web App</b> on if shown.</li></ol>"
  }
};
