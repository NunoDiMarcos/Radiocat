temaImagen({ id: "pr", nombre: { es: "Bad Kerchi PR", en: "Bad Kerchi PR" }, corte: 530,
  colores: paleta("#1d1640", "#2f2458", "#fff4e4", "#c4b0d8", "#3fd0c9", "#ff6b57", "#ff6b57", "#06302e", "rgba(52,34,84,.93)", "#251c4a", "rgba(255,107,87,.55)"),
  efectos: FX.cielo("#3a1d6e", 560) + FX.luces([[144, 675, 120]], "#ffb45c") +
    FX.luces([[361, 495, 30], [436, 488, 30], [516, 485, 30], [301, 562, 30], [474, 552, 30], [564, 548, 30], [115, 590, 26], [200, 570, 26]], "#ffe08a") +
    FX.destellos([[30, 745], [80, 780], [20, 815], [110, 725]]) + FX.altavoces([[616, 757, 30], [553, 832, 34], [632, 832, 34]]) +
    FX.notas([[540, 690], [610, 660], [80, 990], [580, 1010]]) + FX.ondas(294, 705),
  css: "#player::before{height:10px;background:radial-gradient(circle,#ffe08a 3px,transparent 4px) 0 0/22px 10px}.sonando #player::before{animation:parpadeo 1s ease-in-out infinite alternate}"
});
