const sectionName = (i) => `MIX   /   ${pad(i + 1)}`;
const bubbles = [
  [176, 269, 126, "#ecff55", "#96b811"],
  [384, 443, 107, "#ffabd8", "#db4687"],
  [144, 499, 96, "#96fcff", "#4bb6ed"],
  [329, 643, 83, "#ffad56", "#ef5718"],
  [403, 216, 81, "#d7c7ff", "#9464eb"],
  [86, 686, 68, "#6dffae", "#03a672"],
  [463, 709, 52, "#fff", "#94c1f2"],
];
function orb(x, y, r, i, t, paint) {
  const q = enter(t, 0.07 * i, 0.98);
  const [, , , base, edge] = bubbles[i];
  layer(
    x + 5 * sin(t + i),
    y + 310 * (1 - q) + 6 * cos(t * 1.64 + i),
    0.048 * sin(i + t * 1.53),
    q * (1 + 0.06 * sin(q * PI)),
    () => {
      shadow("#08106079", 18, 11);
      circle(
        0,
        0,
        r,
        glow(-r * 0.25, -r * 0.38, r * 1.5, white, base, base, edge),
      );
      shadow("transparent", 0);
      paint();
      ring(0, 0, r - 3, "#ffffff9e", 2);
      ring(0, 0, r * 0.9, "#ffffffe0", r * 0.034, 3.77, 4.42);
      circle(r * 0.52, -r * 0.6, r * 0.054, white);
    },
  );
}
function draw(s, t) {
  rect(0, 0, 540, 800, linear(0, 0, 540, 800, "#1577fa", "#003ee5", "#2020ad"));
  for (let i = 0; i < 26; i++) {
    const x = seed(i + 89) * 540,
      y = 828 - ((seed(i) * 842 + 42 * t) % 866),
      r = 3 + seed(i + 2) * 16;
    ring(x, y, r, "#c4f8ffa0");
    circle(x - r * 0.42, y - r * 0.53, r * 0.17, "#ffffffb0");
  }
  tag(`DOUYIN   /   ${data.year}`, 34, 53, white, 16, "left");
  text(
    s.cover
      ? making
        ? L("选题配方", "Topic mix")
        : L("收藏配方", "Your mix")
      : s.summary
        ? L("每种兴趣有几条？", "Posts by theme")
        : s.title,
    31,
    98,
    42,
    white,
    sans,
    900,
    "left",
    479,
  );
  if (s.cover || s.summary) {
    const groups = data.groups;
    const centers =
      groups.length === 1
        ? [[270, 452, 202]]
        : groups.length === 2
          ? [
              [189, 309, 155],
              [345, 576, 142],
            ]
          : groups.length === 3
            ? [
                [188, 297, 151],
                [378, 513, 134],
                [143, 616, 102],
              ]
            : bubbles;
    groups.forEach(({ name, count }, i) => {
      const [x, y, r] = centers[i];
      orb(x, y, r, i, t, () => {
        text(
          name,
          0,
          -r * 0.29,
          max(16, r * 0.22),
          ink,
          sans,
          800,
          "center",
          r * 1.53,
        );
        text(
          s.cover !== swapMetric
            ? Math.round((count / stats.count) * 100) + "%"
            : count,
          0,
          r * 0.15,
          r * 0.67,
          ink,
          "Poster",
          400,
          "center",
          r * 1.52,
          -1,
        );
      });
    });
  } else {
    const positions =
      s.keys.length === 1
        ? [[259, 411, 205]]
        : s.keys.length === 2
          ? [
              [186, 309, 162],
              [351, 599, 146],
            ]
          : [
              [183, 300, 150],
              [389, 511, 123],
              [145, 628, 116],
            ];
    s.keys.forEach((n, i) => {
      const [x, y, r] = positions[i];
      orb(x, y, r, i, t, () => {
        avatar(n, 0, 0, r * 0.88);
        rect(-r * 0.76, r * 0.26, r * 1.52, r * 0.31, ink, r * 0.16);
        text(
          s.entry.photos[i].caption,
          0,
          r * 0.409,
          r * 0.147,
          white,
          sans,
          700,
          "center",
          r * 1.36,
        );
      });
    });
    orb(442, 220, 58, 4, t, () =>
      text(pad(s.i + 1), 0, 0, 57, ink, "Poster", 400),
    );
  }
  grain(0.09);
}
