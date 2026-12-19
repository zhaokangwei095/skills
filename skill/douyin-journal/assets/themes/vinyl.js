function drawVinyl(t, n) {
  const disk = texture("vinyl", 1080, 1080, () => {
    c.translate(540, 540);
    circle(0, 0, 535, "#09080a");
    for (let i = 202; i < 525; i += 2)
      ring(0, 0, i, `rgba(221,219,248,${0.04 + seed(i) * 0.18})`, 1.35);
    for (let i = 0; i < 6; i++) ring(0, 0, 214 + 51 * i, "#08070abd", 7);
    ring(0, 0, 532, "#aaa8c1", 3);
    ring(0, 0, 522, "#000", 5);
    const reflection = c.createConicGradient(0, 0, 0);
    for (let i = 0; i <= 4; i++) {
      reflection.addColorStop(i / 4, "#a3a0ff00");
      if (i < 4) {
        reflection.addColorStop(i / 4 + 0.09, "#bfb5ff16");
        reflection.addColorStop(
          i / 4 + 0.127,
          i % 2 ? "#c7bcff80" : "#fde8ff48",
        );
        reflection.addColorStop(i / 4 + 0.18, "#bfb5ff00");
      }
    }
    circle(0, 0, 528, reflection);
  });
  layer(257, 399, 0.065 * sin(t), 0.94 * enter(t, 0, 0.87), () => {
    shadow("#000b", 36, 17);
    c.drawImage(disk, -270, -270, 540, 540);
    shadow("transparent", 0);
    layer(0, 0, t * 1.35, 1, () => {
      circle(0, 0, 102, lemon);
      avatar(n, 0, 0, 76);
      circle(0, 0, 10, "#07060b");
      for (let i = 0; i < 3; i++)
        layer(0, 0, (i * TAU) / 3, 1, () => tag("NIGHT FM", 0, -88, ink, 12));
      ring(0, 0, 231, "#ffffff66", 2, 0.6, 1.22);
    });
  });
  layer(501, 170, -0.07 + 0.46 * enter(t, 0.3, 1.8) + 0.08 * sin(t), 1, () => {
    shadow("#000c", 9, 6);
    circle(0, 0, 33, "#1d1c25");
    ring(0, 0, 30, "#9d9aab", 4);
    rect(
      -9,
      -6,
      18,
      228,
      linear(-9, 0, 9, 0, "#666571", "#ffffff", "#aaa8b2", "#40404b"),
      9,
    );
    circle(0, 0, 14, "#17171a");
    layer(0, 210, 0.22, 1, () => {
      rect(-17, 0, 34, 66, "#27272b", 6);
      rect(-17, 48, 34, 21, lemon, 4);
    });
  });
}
const lemon = "#e6ff44";
const sectionName = (i) =>
  `SIDE ${i < pages.length / 2 ? "A" : "B"}   /   TRACK ${pad(i + 1)}`;
function draw(s, t) {
  const focus = Math.floor(t / 4) % s.keys.length;
  const n = s.keys[focus];
  photo(n, 0, 0, 540, 800, 1.3);
  rect(
    0,
    0,
    540,
    800,
    linear(0, 0, 540, 754, "#160823d9", "#42206bd1", "#040111f9"),
  );
  tag(sectionName(s.i), 32, 47, lemon, 16, "left");
  text(
    s.cover ? L("午夜放映室", "Midnight FM") : s.title,
    29,
    100,
    47,
    white,
    sans,
    900,
    "left",
    461,
  );
  drawVinyl(t, n);
  const primary = s.cover
    ? data.year
    : s.summary
      ? measures[1][0]
      : pad(s.i + 1);
  text(primary, 30, 695, 81, lemon, "Poster", 400, "left", 228);
  for (let i = 0; i < 39; i++) {
    const h =
      3 +
      pow(0.5 + 0.5 * sin(t * 5 - i * 0.2) + 0.16 * sin(i * 1.9 + t * 9), 2) *
        47;
    rect(270 + i * 6, 718 - h, 3.7, h, lemon);
  }
  text(
    s.cover
      ? "DOUYIN   /   REPLAY"
      : s.summary
        ? measures[1][1]
        : s.entry.photos[focus].caption,
    34,
    762,
    24,
    white,
    sans,
    700,
    "left",
    460,
  );
  grain(0.18);
}
