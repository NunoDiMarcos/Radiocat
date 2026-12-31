temaImagen({ id: "nube", nombre: { es: "Kerchi Salesforce", en: "Kerchi Salesforce" }, corte: 600,
  colores: paleta("#0b1d46", "#14306b", "#f4f9ff", "#a9c4f0", "#5fd0ff", "#ff6f91", "#8e6cf0", "#05213f", "rgba(20,52,120,.94)", "#10275a", "rgba(95,208,255,.5)"),
  efectos: FX.luces([[126, 705, 70], [516, 670, 70]], "#bfe9ff") + FX.luces([[70, 430, 80]], "#ff6fd8") + FX.luces([[343, 512, 80]], "#5ff0ff") +
    FX.paneles([[60, 800, 80, 80, "#5ff0ff"], [508, 775, 80, 75, "#d68bff"], [508, 885, 80, 75, "#8fa8ff"], [352, 1045, 75, 45, "#7dffd4"]]) +
    FX.nubes([[180, 160, 150], [480, 120, 130]]) + '<g class="cargando-fx">' + FX.giro(296, 545) + "</g>" + FX.ondas(296, 780),
  css: "#player::before{background:linear-gradient(90deg,#2fd4c4,#5fd0ff,#8e6cf0,#ff6f91,#ffd34e)}#eq i:nth-child(1){background:#2fd4c4}#eq i:nth-child(3){background:#ff6f91}#eq i:nth-child(4){background:#ffd34e}#eq i:nth-child(5){background:#a58bff}"
});
