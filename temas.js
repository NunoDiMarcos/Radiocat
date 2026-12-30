/* LISTA DE TEMAS. Para añadir uno:
   1) crea tema-ID.js (copia tema-tejado.js y cambia lo que quieras)
   2) añade "ID" a esta lista
   El primero es el de reserva si otro falla. */
window.LISTA_TEMAS = ["tejado"];
window.TEMAS = {};
window.registrarTema = function (t) { window.TEMAS[t.id] = t; };
