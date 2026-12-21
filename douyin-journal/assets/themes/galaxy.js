const sectionName = (i) => `ORBIT   /   ${pad(i + 1)}`;
function draw(s, t) {
  const ice = "#c2f8ff";
  rect(0, 0, 540, 800, glow(279, 401, 461, "#124297", "#091343", "#020719"));
  for (let i = 0; i < 297; i++) {
    const x = seed(i) * 540,
      y = seed(i + 45) * 800;
    circle(x, y, 0.2 + seed(10 + i) * 1.15, "#a5e7ff99");
    if (i % 21 === 0) sparkle(x, y, 5 + 4 * sin(i + t * 2.9), white);
  }
  tag(`${data.year}   /   DOUYIN`, 270, 48, ice, 16);
  text(
    s.cover
      ? making
        ? L("我的系列星系", "My series")
        : L("我的博主星系", "Creator galaxy")
      : s.summary
        ? L("这片星空里", "My collection")
        : s.title,
    270,
    103,
    42,
    white,
    sans,
    700,
    "center",
    467,
  );
  const countNodes = min(46, max(12, making ? stats.count : stats.authors));
  const points = Array.from({ length: countNodes }, (_, i) => {
    const lat = Math.acos(1 - (2 * (i + 0.5)) / countNodes),
      angle = i * 2.39996 + (t + rotation) * 0.31 + s.i * 0.88;
    const z = sin(lat) * cos(angle),
      k = enter(t, seed(i) * 0.43, 1.17);
    return {
      x: 270 + 238 * sin(lat) * sin(angle) * k,
      y: 407 + 249 * cos(lat) * k,
      z,
      r: (17 + 13 * seed(i + 42)) * (1 + 0.31 * z) * k,
      i,
    };
  });
  for (const a of points)
    for (const b of points) {
      if (
        b.i < a.i &&
        Math.hypot(a.x - b.x, a.y - b.y, 244 * (a.z - b.z)) < 213
      )
        line(a.x, a.y, b.x, b.y, "#86dfff54", 1.2);
    }
  points.sort((a, b) => a.z - b.z);
  for (const { x, y, r, z, i } of points) {
    if (r <= 0.1) continue;
    layer(
      x,
      y,
      0,
      1,
      () => {
        const n = shots[i % 2 === 0 ? i / 2 : countNodes - (i + 1) / 2];
        if (n) {
          circle(0, 0, r + 2, ice);
          avatar(n, 0, 0, r);
        } else {
          circle(
            0,
            0,
            r * 0.46,
            glow(0, 0, r * 0.46, "#ceffff", "#2e89fc7f", "#428cff00"),
          );
          sparkle(0, 0, r * 0.31, ice, t * 0.3 + i);
        }
      },
      0.72 + z * 0.27,
    );
  }
  circle(
    270,
    404,
    175,
    glow(270, 404, 175, "#050326", "#071135f7", "#01072200"),
  );
  if (s.cover || s.summary) {
    const [v, name] =
      s.cover && (making || stats.authors)
        ? measures[making ? 1 : 2]
        : measures[making ? 0 : 1];
    shadow("#49d7ff88", 15);
    text(
      count(v, t, 0.1, 1.34),
      270,
      380,
      117,
      white,
      "Wide",
      400,
      "center",
      243,
      -5,
    );
    shadow("transparent", 0);
    text(name, 270, 467, 23, ice, sans, 800, "center", 222);
  } else {
    const n = s.keys[Math.floor(t / 3) % s.keys.length];
    avatar(n, 270, 400, 105);
    ring(270, 400, 114, ice, 2.2, t, t + 5.4);
    ring(270, 400, 122, "#4ab5ff9a", 1, -t, -t + 4.8);
  }
  const list = s.keys
    .filter(
      (n, j) =>
        s.keys.findIndex(
          (key) => data.photos[key].author === data.photos[n].author,
        ) === j,
    )
    .slice(0, 3);
  list.forEach((n, i) => {
    layer(
      270 + (i - (list.length - 1) / 2) * 169,
      704,
      0,
      enter(t, 0.22 + i * 0.13, 0.74),
      () => {
        avatar(n, 0, 0, 34);
        ring(0, 0, 39, ice, 1.5, t + i, t + i + 5.7);
        text(
          making
            ? data.photos[n].topic
            : data.photos[n].author
              ? "@" + data.photos[n].author
              : "✦",
          0,
          62,
          17,
          white,
          sans,
          700,
          "center",
          155,
        );
      },
    );
  });
  grain(0.08);
}
