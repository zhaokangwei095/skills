const chrome = surface(324, 576);
const chromeContext = chrome.getContext("2d");
const chromePixels = chromeContext.createImageData(324, 576);
const ramp = Array.from({ length: 1024 }, (_, i) => {
  const stops = [
    [12, 7, 31],
    [43, 23, 84],
    [102, 71, 190],
    [205, 189, 255],
    [247, 255, 253],
    [131, 193, 250],
    [48, 24, 130],
    [24, 9, 69],
    [237, 183, 251],
    [255, 248, 255],
  ];
  const pos = (i * 8.999) / 1023;
  const k = Math.floor(pos);
  return stops[k].map((ch, a) => mix(ch, stops[k + 1][a], pos - k));
});
function liquidBackground(t) {
  const pixels = chromePixels.data;
  let p = 0;
  for (let j = 0; j < 576; j++) {
    const y = (j - 288) / 111;
    const sy = sin(y * 2.35 + t * 0.8),
      cy = cos(y * 1.3 + t * 0.6);
    for (let i = 0; i < 324; i++) {
      const x = (i - 162) / 111;
      const a = x + 0.65 * sy + 0.53 * cos(1.7 * x + y + t * 0.87);
      const b =
        y + 0.41 * sin(3.2 * x + cy + t * 0.72) + 0.29 * cos(a * 3 - t * 0.78);
      const f =
        sin(2.1 * a + t * 0.66) +
        cos(3 * b + sy) +
        0.58 * sin(3.55 * a - 2 * b + t * 0.65);
      const color = ramp[Math.floor(511.5 + 511.4 * sin(f * 1.92 + 0.58 * cy))];
      pixels[p++] = color[0];
      pixels[p++] = color[1];
      pixels[p++] = color[2];
      pixels[p++] = 255;
    }
  }
  chromeContext.putImageData(chromePixels, 0, 0);
  c.drawImage(chrome, 0, 0, 540, 800);
}
const sectionName = (i) => `CHAPTER   /   ${pad(i + 1)}`;
function draw(s, t) {
  liquidBackground(t + s.i * 1.7);
  rect(
    0,
    0,
    540,
    800,
    glow(270, 399, 360, "#130437ff", "#210852cc", "#16073700"),
  );
  layer(270, 399, 0, 1, () => {
    for (let i = 0; i < 120; i++)
      layer(0, 0, (i * TAU) / 120 + t * 0.07, 1, () =>
        rect(-0.8, -240, 1.6, i % 5 ? 6 : 20, i % 5 ? "#ffffff85" : white),
      );
    for (let i = 0; i < 3; i++)
      ring(
        0,
        0,
        209 - i * 5,
        "#efdeffca",
        1,
        t * 0.8 + i * 2,
        t * 0.8 + i * 2 + 1.62,
      );
    layer(0, 0, t * 0.8, 1, () => sparkle(209, 0, 23, white));
    if (s.cover || s.summary) {
      const [value, label] = s.summary
        ? measures[1 + (Math.floor(t / 3) % 3)]
        : measures[0];
      tag(
        s.cover ? (making ? "P O S T S" : "S A V E D") : "R E C A P",
        0,
        -123,
        "#dac8ff",
        17,
      );
      text(
        value === "—" ? value : count(value, t),
        0,
        -13,
        180,
        white,
        "Poster",
        400,
        "center",
        333,
        -4,
      );
      text(label, 0, 104, 31, white, sans, 700, "center", 291, 4);
    } else {
      const focus = Math.floor(t / 3) % s.keys.length;
      avatar(s.keys[focus], 0, 0, 175, 1 + 0.1 * sin(t * 1.05) ** 2);
      ring(0, 0, 176, white, 3);
      layer(0, 0, -t * 0.6, 1, () => {
        sparkle(182, 0, 22, white);
        sparkle(-182, 0, 13, white);
      });
    }
  });
  layer(270, 685 + 7 * sin(t * 1.7), 0, 1, () => {
    shadow("#100322", 12);
    text(
      s.cover || s.summary
        ? data.year
        : s.entry.photos[Math.floor(t / 3) % s.keys.length].caption,
      0,
      0,
      36,
      white,
      sans,
      900,
      "center",
      428,
    );
    tag("DOUYIN   /   LIQUID TIME", 0, 42, white, 16);
  });
  grain(0.08);
}
