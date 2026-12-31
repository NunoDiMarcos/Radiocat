temaImagen({ id: "muralla", nombre: { es: "Kerchi Gran Muralla", en: "Kerchi Great Wall" }, corte: 540,
  colores: paleta("#2a1512", "#43241d", "#fff3dc", "#d3ac8e", "#f5c451", "#c8362b", "#c8362b", "#3a1a08", "rgba(96,32,26,.93)", "#341b17", "rgba(245,196,81,.55)"),
  efectos: FX.luces([[198, 488, 190]], "#ffe29a") + FX.luces([[400, 468, 40], [468, 465, 40], [576, 470, 40]], "#ff7a3c") +
    FX.nubes([[110, 740, 190], [470, 640, 160], [180, 900, 170]]) + FX.petalos("#f7b7c9", [[560, 640], [120, 820], [620, 900], [220, 560], [420, 1000]]) + FX.ondas(305, 690, "#fff6e0"),
  css: "#player::before{background:repeating-linear-gradient(90deg,#f5c451 0 10px,transparent 10px 16px)}"
});
