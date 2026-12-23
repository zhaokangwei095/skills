const sectionName = (i) => `ORDER   /   ${pad(i + 1)}`;
function draw(s, t) {
  const green = "#00573d",
    dark = "#161f19";
  rect(0, 0, 540, 800, linear(0, 0, 540, 800, "#009261", green, "#002d23"));
  layer(270, 400, -0.4, 1, () => {
    for (let i = -5; i <= 5; i++)
      for (let j = -2; j <= 2; j++)
        tag(
          "THANK YOU   ✳   DOUYIN",
          j * 462 + ((t * 28) % 462),
          i * 114,
          "#dfff802d",
          30,
        );
  });
  const ticket = texture("slip" + s.i, 864, 1330, () => {
    c.scale(2, 2);
    rect(0, 0, 432, 649, "#fff9e4");
    for (let i = 0; i < 27; i++) {
      c.beginPath();
      c.moveTo(i * 16, 648);
      c.lineTo(i * 16 + 8, 663);
      c.lineTo(i * 16 + 16, 648);
      c.fillStyle = "#fff9e4";
      c.fill();
    }
    const dash = (y) => {
      c.setLineDash([6, 5]);
      line(26, y, 406, y, dark, 1.7);
      c.setLineDash([]);
    };
    text("DOUYIN", 216, 61, 66, dark, "Wide", 400, "center", 367, -3);
    tag(
      `${data.year}   /   No. ${pad(s.i + 1)}   /   ${making ? "POSTED" : "SAVED"}`,
      216,
      110,
      dark,
      16,
    );
    dash(138);
    text(
      s.cover ? L("我的年度小票", "My annual receipt") : s.title,
      216,
      176,
      33,
      dark,
      sans,
      900,
      "center",
      381,
    );
    dash(213);
    if (s.cover || s.summary) {
      const rows = s.cover
        ? measures.map(([v, name]) => [name, v])
        : data.groups.map((g) => [g.name, g.count]);
      const step = 236 / rows.length;
      rows.forEach(([label, v], i) => {
        const y = 218 + step * (i + 0.5);
        text(label, 29, y, 22, dark, mono, 700, "left", 254);
        text(v, 402, y, min(34, step * 0.73), dark, mono, 900, "right", 123);
      });
    } else {
      const width = 365 / s.keys.length;
      s.keys.forEach((n, i) => {
        const x = 36 + i * width;
        c.save();
        c.filter = "grayscale(1) contrast(1.18)";
        photo(n, x, 234, width - 7, 163);
        c.restore();
        text(
          s.entry.photos[i].caption,
          x + (width - 7) * 0.5,
          423,
          20,
          dark,
          mono,
          700,
          "center",
          width - 10,
        );
      });
    }
    dash(459);
    tag(date, 27, 500, dark, 15, "left", 242);
    dash(540);
    for (let x = 48; x < 387;) {
      const w = 1 + Math.floor(seed(x + s.i) * 5);
      rect(x, 556, w, 48, dark);
      x += w + 1 + Math.floor(seed(x + 2) * 4);
    }
    tag(
      `* ${data.year}   ${pad(stats.total)}   ${pad(stats.count)} *`,
      216,
      626,
      dark,
      15,
    );
  });
  layer(270, 64, 0.054 + 0.012 * sin(t * 1.7), 1, () => {
    shadow("#001e18b5", 12, 7);
    rect(-237, -16, 474, 36, "#0a201d", 18);
    shadow("transparent", 0);
    c.save();
    c.beginPath();
    c.rect(-270, 0, 540, 776);
    c.clip();
    shadow("#00151095", 25, 14);
    c.drawImage(ticket, -216, -660 * (1 - enter(t, 0, 2.3)), 432, 665);
    shadow("transparent", 0);
    rect(-216, 0, 432, 41, linear(0, 0, 0, 41, "#0c0f0d80", "#0c0f0d00"));
    layer(
      119,
      502,
      -0.31,
      1.9 - 0.91 * enter(t, 1.47, 0.4),
      () => {
        const red = "#dc391f";
        ring(0, 0, 59, red, 4);
        ring(0, 0, 52, red, 1.5);
        text(
          s.last
            ? L("已签收", "SIGNED")
            : making
              ? L("已发布", "POSTED")
              : L("已收藏", "SAVED"),
          0,
          0,
          27,
          red,
          sans,
          900,
          "center",
          101,
        );
        tag("★ ★ ★", 0, 28, red, 13);
        tag(data.year, 0, -28, red, 13);
      },
      enter(t, 1.47, 0.32),
    );
    c.restore();
    rect(-220, -9, 440, 10, "#101e16", 4);
  });
  tag("THANK YOU FOR WATCHING", 270, 763, "#dcff75", 16);
  grain(0.16);
}
