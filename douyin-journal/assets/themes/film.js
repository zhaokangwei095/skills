const sectionName = (i) => `FILM   /   ${pad(i + 1)}A`;
const cream = "#fff0cb",
  ember = "#ff602e";
function strip(keys, t, y, a, dir) {
  layer(270, y, a, 1, () => {
    shadow("#000c", 24, 10);
    rect(-650, -115, 1300, 230, "#0d0906");
    shadow("transparent", 0);
    const delta = dir * ((t + rotation) * 45 + 185 * enter(t, 0, 1.45));
    const offset = Math.floor(delta / 178);
    for (let j = -3; j <= 3; j++) {
      const x = delta - offset * 178 + j * 178 - 90;
      const n = (((j - offset) % keys.length) + keys.length) % keys.length;
      photo(keys[n], x, -88, 171, 176);
      rect(x, -88, 171, 176, "#ff9e3617");
      for (let k = 0; k < 7; k++)
        for (const side of [-1, 1])
          rect(x + k * 25, side * 101 - 5, 15, 10, cream, 2);
      tag(`FILM  ${pad(n + 1)}A`, x + 5, 78, cream, 10, "left");
    }
  });
}
function draw(s, t) {
  rect(0, 0, 540, 800, "#160e08");
  if (s.cover || s.last) {
    strip(shots, t, 105, -0.14, -1);
    strip([...shots].reverse(), t, 695, -0.14, 1);
    tag(`DOUYIN    /    ${data.year}    •    REWIND`, 270, 292, cream, 16);
    if (s.cover) {
      text(
        count(s.value, t),
        270,
        390,
        180,
        cream,
        "Wide",
        400,
        "center",
        410,
        -7,
      );
      text(s.unit, 270, 505, 26, cream, sans, 800, "center", 356, 5);
    } else {
      text("THE END", 270, 387, 103, cream, "Poster", 400, "center", 427);
      text(
        s.entry.photos[0].caption,
        270,
        484,
        26,
        cream,
        serif,
        700,
        "center",
        411,
      );
    }
    for (const side of [-1, 1])
      for (let j = 0; j < 8; j++)
        layer(270 + side * 202, 309, (j * PI) / 8 + t * 0.33, 1, () =>
          rect(-1.7, -21, 3.4, 42, ember),
        );
  } else if (s.summary) {
    strip(shots, t, 72, 0.09, -1);
    strip(shots, t, 741, 0.09, 1);
    tag("CONTACT SHEET", 270, 241, ember, 19);
    measures.forEach(([v, k], i) => {
      const x = 149 + (i % 2) * 243,
        y = 327 + Math.floor(i / 2) * 163;
      text(
        v === "—" ? v : count(v, t, 0.09 * i),
        x,
        y,
        90,
        cream,
        "Poster",
        400,
        "center",
        188,
      );
      text(k, x, y + 64, 21, cream, sans, 700, "center", 207);
    });
  } else {
    const p = t * 0.34 + Math.abs(rotation) * 0.62,
      focus = Math.floor(p) % s.keys.length;
    const x = 270;
    tag("FRAME  /  " + pad(focus + 1), x, 57, ember, 21);
    layer(270, 353, -0.032 + 0.025 * sin(t), 0.94 + enter(t) * 0.06, () => {
      for (const side of [-1, 1])
        for (let i = 0; i < 14; i++)
          rect(side * 231 - 7, -247 + i * 36, 14, 23, cream, 3);
      photo(s.keys[focus], -207, -250, 414, 500, 1 + (p % 1) * 0.1);
      rect(
        -207,
        -250,
        414,
        500,
        `rgba(255,236,186,${0.42 * (1 - enter(p % 1, 0, 0.16))})`,
      );
    });
    text(
      s.entry.photos[focus].caption,
      270,
      655,
      28,
      cream,
      serif,
      700,
      "center",
      450,
    );
    strip(s.keys, t, 795, -0.025, 1);
  }
  c.save();
  c.globalCompositeOperation = "screen";
  rect(
    0,
    0,
    540,
    800,
    glow(
      -135 + 110 * sin(t * 1.1),
      260,
      332,
      "#ffae55",
      "#ee340472",
      "#ef340000",
    ),
  );
  rect(
    0,
    0,
    540,
    800,
    glow(633, 555 + 110 * cos(t), 242, "#ff5802bb", "#ee350000"),
  );
  c.restore();
  for (let j = 0; j < 57; j++)
    circle(
      seed(j) * 540,
      (seed(j + 11) * 800 + t * 15) % 800,
      seed(j + 97) * 1.35,
      "#ffd88b8c",
    );
  grain(0.23);
}
