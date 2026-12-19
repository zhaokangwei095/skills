const sectionName = (i) => `MEMORY   /   ${pad(i + 1)}`;
function draw(s, t) {
  rect(0, 0, 540, 800, "#09080b");
  const order = [...new Set([...s.keys, ...shots])];
  for (let row = -4; row <= 4; row++)
    for (let col = -7; col <= 7; col++) {
      const u =
          (col * TAU) / 15 +
          (t + rotation) * 0.19 +
          0.5 * enter(t, 0, 1.4) +
          row * 0.08 +
          s.i * 0.47,
        v = row * 0.322 + 0.045 * sin(t * 0.8);
      const z = cos(u) * cos(v);
      if (z < 0.12) continue;
      const x = 270 + 458 * sin(u) * cos(v),
        y = 400 + 427 * sin(v);
      const w = 189 * cos(v) * cos(u),
        h = 136 * cos(v);
      if (x + w / 2 < 0 || x - w / 2 > 540) continue;
      const n = order[((row + 4) * 3 + (col + 7)) % order.length];
      layer(
        x,
        y,
        0,
        1,
        () => {
          c.transform(1, 0, (-sin(v) * sin(u)) / cos(v), 1, 0, 0);
          c.beginPath();
          c.roundRect(-w * 0.476, -h * 0.47, w * 0.952, h * 0.94, 9);
          c.clip();
          photo(n, -w / 2, -h / 2, w, h);
        },
        0.4 + z * 0.5,
      );
    }
  rect(
    0,
    0,
    540,
    800,
    glow(270, 395, 411, "#09080bfa", "#0a080be6", "#0b060a16"),
  );
  const lime = "#e1ff43";
  layer(270, 389, 0, 0.88 + 0.12 * enter(t, 0.05), () => {
    tag(
      s.last ? "DOUYIN    /    THE END" : "DOUYIN    /    MEMORIES",
      0,
      -123,
      lime,
      16,
    );
    if (s.cover || s.last) {
      String(data.year)
        .split("")
        .forEach((ch, i) =>
          text(
            ch,
            -160 + 107 * i,
            -26 + 128 * (1 - enter(t, 0.09 * i, 0.91)),
            162,
            white,
            "Wide",
            400,
            "center",
            114,
          ),
        );
    } else if (s.summary) {
      text(
        count(measures[1][0], t),
        0,
        -23,
        121,
        white,
        "Wide",
        400,
        "center",
        398,
      );
    } else {
      const n = s.keys[Math.floor(t / 3) % s.keys.length];
      avatar(n, 0, -8, 101);
      ring(0, -8, 104, lime, 3);
    }
    const line = s.summary ? measures[1][1] : s.title;
    layer(0, 149, -0.051, enter(t, 0.33, 0.68), () => {
      rect(-213, -32, 426, 64, lime, 32);
      text(line, 0, -1, 29, ink, sans, 900, "center", 392);
    });
  });
  for (let i = 0; i < 63; i++) {
    const d = (t * 0.4 + seed(i) * 2.6) % 2.6,
      a = seed(i + 13) * TAU;
    const x = 270 + 311 * cos(a) * d + 21 * sin(i + t * 4),
      y = 382 + 449 * sin(a) * d + 196 * d * d;
    if (abs(y - 421) < 172 && abs(x - 270) < 215) continue;
    layer(x, y, i + t * 2, 1, () =>
      rect(
        -5,
        -8,
        10 * sin(t * 5 + i),
        16,
        [lime, "#ff7750", "#ddabff", white][i % 4],
      ),
    );
  }
  grain(0.12);
}
