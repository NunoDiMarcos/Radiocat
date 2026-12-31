temaImagen({ id: "joseon", nombre: { es: "Joseon", en: "Joseon" }, corte: 540,
  colores: paleta("#101a33", "#1b2a47", "#f8efdc", "#9fb2c4", "#57c9b4", "#d4483b", "#2f9d8b", "#08201c", "rgba(34,30,52,.92)", "#142139", "rgba(87,201,180,.45)"),
  efectos: FX.luces([[453, 230, 170]], "#ffefb8") + FX.luces([[481, 747, 85], [27, 840, 75], [366, 1335, 100]]) +
    FX.petalos("#f3a7b4", [[120, 560], [560, 480], [640, 760], [60, 640]]) + FX.estrellas([[80, 120], [250, 300], [600, 90], [180, 210]]) + FX.ondas(306, 690),
  css: "#player::before{background:repeating-linear-gradient(90deg,#d4483b 0 18px,#f2c14e 18px 22px,#2f9d8b 22px 40px,#f8efdc 40px 43px)}"
});
