temaImagen({ id: "ramen", nombre: { es: "Japón Ramen", en: "Japan Ramen" }, corte: 520,
  colores: paleta("#1b1013", "#31201d", "#fdf0d9", "#c5a58f", "#f7d9a0", "#d6402c", "#d6402c", "#2b120c", "rgba(62,30,24,.93)", "#25161a", "rgba(214,64,44,.55)"),
  efectos: FX.luces([[20, 615, 90], [645, 565, 100], [480, 672, 70], [592, 668, 60]]) + FX.vapor(172, 880) +
    FX.petalos("#f6b6c8", [[140, 430], [90, 600], [330, 380], [600, 520], [30, 760]]) + FX.estrellas([[180, 90], [420, 60], [560, 200]]) + FX.ondas(300, 690, "#ffe7c2"),
  css: "#player::before{height:10px;background:radial-gradient(circle at 12px 0,#d6402c 11px,transparent 12px) 0 0/24px 10px}#bPlay{box-shadow:0 0 0 4px #d6402c}"
});
