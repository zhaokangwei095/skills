function waves(t) {
  for (let j = 0; j < 87; j++) {
    const depth = j / 87;
    c.beginPath();
    c.moveTo(-5, 965);
    for (let x = -5; x < 551; x += 5) {
      const a = x * 0.0109 + depth * 7;
      const y =
        435 +
        j * 4.5 +
        (1 - depth * 0.83) *
          (54 * sin(a - t * 0.8) +
            28 * cos(0.024 * x + t + depth * 9) +
            13 * sin(0.046 * x + t * 0.9 - depth * 12) +
            5 * sin(0.11 * x + t));
      c.lineTo(x, y);
    }
    c.lineTo(550, 965);
    c.closePath();
    c.fillStyle = `hsl(${184 + depth * 35},${30 + depth * 38}%,${53 - depth * 46}%)`;
    c.fill();
    c.lineWidth = j % 6 ? 0.84 : 1.5;
    c.strokeStyle = `rgba(240,255,239,${0.49 - depth * 0.45})`;
    c.stroke();
  }
}
const sectionName = (i) => `ECHO   /   ${pad(i + 1)}`;
function draw(s, t) {
  const navy = "#0b2838",
    sun = "#ff7341";
  rect(0, 0, 540, 800, linear(0, 0, 0, 627, "#a7d2d4", "#f6ead5", "#ffb08a"));
  const y = 391 + 123 * (1 - enter(t, 0, 2));
  circle(270, y, 146, linear(0, y - 130, 0, y + 140, "#ff6032", "#ffa04b"));
  if (!s.summary && !s.cover) {
    avatar(
      s.keys[Math.floor(t / 4) % s.keys.length],
      270,
      y,
      139,
      1 + 0.05 * sin(t) ** 2,
    );
    circle(270, y, 139, "#f6663228");
  }
  tag(`DOUYIN    /    ${data.year}`, 270, 62, navy, 17);
  text(
    s.cover
      ? making
        ? L("四季里的创作", "Creative tides")
        : L("我的收藏，潮起潮落", "The tides of my year")
      : s.title,
    270,
    121,
    40,
    navy,
    serif,
    800,
    "center",
    455,
  );
  if (s.cover || s.summary) {
    text(count(s.value, t), 251, 196, 81, navy, "Poster", 400, "center", 199);
    text(s.unit, 369, 209, 19, navy, sans, 700, "left", 145);
  } else
    text(
      s.entry.photos[Math.floor(t / 4) % s.keys.length].caption,
      270,
      196,
      25,
      navy,
      serif,
      700,
      "center",
      415,
    );
  for (let i = 0; i < 5; i++) {
    const x = ((72 + 25 * i + t * 15) % 610) - 30,
      y = 294 - i * 9 + 16 * sin(2 + i * 0.9);
    c.beginPath();
    c.moveTo(x - 9, y + sin(t * 5 + i) * 4);
    c.quadraticCurveTo(x - 3, y - 3, x, y + 4);
    c.quadraticCurveTo(x + 4, y - 4, x + 9, y + sin(t * 5 + i) * 4);
    c.strokeStyle = navy;
    c.lineWidth = 2;
    c.stroke();
  }
  waves(t + s.i * 1.67);
  rect(0, 478, 540, 322, linear(0, 476, 0, 800, "#04182600", "#061932ea"));
  if (s.summary || s.cover) {
    const groups = data.groups;
    const peak = max(...groups.map((g) => g.count));
    groups.forEach(({ count, name }, i) => {
      const step = 470 / groups.length,
        x = 35 + (i + 0.5) * step,
        h = ((121 * count) / peak) * enter(t, 0.15 + i * 0.08, 1.45);
      rect(x - 11, 661 - h, 22, h, count === peak ? sun : "#e8ffffbb", 10);
      text(count, x, 641 - h, 21, white, mono);
      text(name, x, 691, 18, white, sans, 700, "center", step - 4);
    });
    text(
      making
        ? L("各主题投稿数", "Posts by theme")
        : L("各主题收藏数", "Saves by theme"),
      270,
      753,
      23,
      white,
      serif,
      800,
    );
  } else {
    const name = data.photos[s.keys[Math.floor(t / 4) % s.keys.length]].author;
    text(
      name ? "@" + name : "✦",
      270,
      623,
      33,
      white,
      serif,
      800,
      "center",
      430,
    );
    tag(sectionName(s.i), 270, 684, "#ddfcfc", 17);
  }
  grain(0.21);
}
