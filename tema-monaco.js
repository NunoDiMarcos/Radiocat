temaImagen({ id: "monaco", nombre: { es: "Kerchi Millonario Mónaco", en: "Kerchi Millionaire Monaco" }, corte: 540,
  colores: paleta("#07101f", "#111c31", "#fbf3dc", "#9aa6bd", "#d9b25c", "#b8862f", "#d9b25c", "#1d1402", "rgba(10,14,26,.94)", "#0c1526", "rgba(217,178,92,.65)"),
  efectos: FX.destellos([[40, 725], [150, 745], [230, 718], [430, 738], [530, 720], [90, 775], [480, 762]]) + FX.luces([[120, 620, 45], [330, 590, 50], [560, 600, 45], [70, 560, 35]]) +
    FX.estrellas([[90, 100], [300, 70], [520, 180], [600, 330], [200, 280]]) + FX.estrellas([[326, 972]], "#ffe9a6") +
    FX.fuegos([[504, 450, "#ffd46b"], [180, 380, "#ff8fb0"], [390, 300, "#9fe0ff"]]) + FX.ondas(300, 697, "#ffe9b0"),
  css: "#player::before{background:linear-gradient(90deg,transparent,#d9b25c,#fff0c0,#d9b25c,transparent);height:3px}#bPlay{border:3px double #6b4d10}"
});
