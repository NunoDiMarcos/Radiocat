temaImagen({ id: "ecuador", nombre: { es: "Ecuador", en: "Ecuador" }, corte: 540,
  colores: paleta("#0f2440", "#19365c", "#fff6df", "#a9c1da", "#ffd23f", "#d9342b", "#3f9a5a", "#2a1c00", "rgba(24,50,92,.94)", "#132c4d", "rgba(255,210,63,.5)"),
  efectos: FX.nubes([[130, 560, 170], [520, 480, 190], [260, 300, 140], [600, 660, 130]]) + FX.vapor(180, 925) +
    FX.luces([[345, 505, 130]], "#ffffff") + FX.pajaros([[120, 380], [200, 420]]) + FX.ondas(300, 705, "#ffffff"),
  css: "#player::before{height:6px;background:repeating-linear-gradient(90deg,#d9342b 0 14px,#ffd23f 14px 20px,#1f5fbf 20px 32px,#ff8c2a 32px 38px,#3f9a5a 38px 46px)}"
});
