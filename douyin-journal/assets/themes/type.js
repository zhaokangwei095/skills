const sectionName = (i) => `CUT   /   ${pad(i + 1)}`;
function draw(s, t) {
  const red = "#ff4126",
    cream = "#fff1d8";
  rect(0, 0, 540, 800, red);
  const words = [
    "REWIND",
    making ? "POSTS" : "SAVED",
    "MOVE",
    "PLAY",
    "LIVE",
    "REPLAY",
    "MORE",
  ];
  layer(270, 401, -0.123, 1, () => {
    for (let i = -5; i <= 5; i++) {
      const x = (i % 2 ? 1 : -1) * ((t * 90 + 241 * enter(t, 0, 0.78)) % 506);
      for (let j = -2; j <= 2; j++)
        text(
          words[s.i % words.length],
          x + 506 * j,
          i * 119,
          160,
          ink,
          "Poster",
          400,
          "center",
          483,
          -2,
        );
    }
  });
  const focus = Math.floor(t / 2.8) % s.keys.length;
  layer(270, 358, -0.12, 0.83 + 0.17 * enter(t), () => {
    for (let i = 0; i < 28; i++)
      layer(0, 0, (i * TAU) / 28 + t * 0.11, 1, () => {
        c.fillStyle = cream;
        c.beginPath();
        c.moveTo(-30, 155);
        c.lineTo(0, 224 + 34 * seed(i) + 10 * sin(t * 2 + i));
        c.lineTo(30, 155);
        c.fill();
      });
    circle(0, 0, 184, cream);
    avatar(s.keys[focus], 0, 0, 166, 1.09 + 0.06 * sin(t));
    if (s.cover || s.summary) {
      circle(0, 0, 166, "#0005");
      shadow(ink, 9, 5);
      text(
        s.cover ? data.year : count(stats.count, t),
        0,
        -6,
        118,
        cream,
        "Wide",
        400,
        "center",
        307,
        -5,
      );
      shadow("transparent", 0);
    }
  });
  layer(270, 79, -0.057, 1, () => {
    rect(-300, -32, 600, 64, cream);
    tag(
      `★  DOUYIN    /    ${data.year}   •   ${pad(s.i + 1)}   ★`,
      0,
      0,
      ink,
      19,
    );
  });
  layer(270 + 605 * (1 - enter(t, 0.22, 0.79)), 592, -0.093, 1, () => {
    rect(-300, -58, 600, 116, cream);
    text(
      s.cover
        ? making
          ? L("我拍过的", "MY WORK")
          : L("我收藏的", "MY PICKS")
        : s.summary
          ? making
            ? L("选题排行", "TOPICS")
            : L("兴趣排行", "TOP MIX")
          : s.entry.photos[focus].caption,
      0,
      -5,
      79,
      ink,
      sans,
      900,
      "center",
      466,
      3,
    );
  });
  layer(270 - 609 * (1 - enter(t, 0.41, 0.8)), 697, 0.052, 1, () => {
    rect(-240, -33, 480, 66, ink);
    text(
      s.summary
        ? data.groups[0].name + "   ×   " + data.groups[0].count
        : s.title,
      0,
      -1,
      31,
      cream,
      sans,
      900,
      "center",
      446,
    );
  });
  grain(0.28);
}
