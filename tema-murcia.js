temaImagen({ id: "murcia", nombre: { es: "España · Murcia", en: "Spain · Murcia" }, corte: 520,
  colores: paleta("#2b1b25", "#452b34", "#fff3e2", "#d5b0a2", "#f6cf4a", "#c4553a", "#3f6fc4", "#35240a", "rgba(92,48,44,.93)", "#361f2a", "rgba(246,207,74,.5)"),
  efectos: FX.luces([[560, 560, 200]], "#ffc56b") + FX.pajaros([[420, 320], [500, 360], [380, 420]]) +
    FX.petalos("#7fae4f", [[600, 780], [520, 640], [640, 560], [120, 600]]) + FX.luces([[618, 855, 30], [575, 885, 28], [640, 900, 26]], "#ffe45c") + FX.ondas(303, 700, "#fff3d6"),
  css: "#player::before{height:8px;background:radial-gradient(circle,#fff 2px,#3f6fc4 2.5px 3.5px,#eef3ff 4px) 0 0/10px 8px}"
});
