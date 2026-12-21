// Build only the chapters supported by the current snapshot. All labels come from this report.
function createExperience(data, L, add, inspect) {
  const { groups, stats, photos, insights } = data;
  const { quiz, palette } = insights;
  const journal = data.style === "journal";
  const choices = [
    ...new Set([
      ...data.cover.photos.map((p) => p.n),
      ...Object.keys(photos).map(Number),
    ]),
  ];
  const making = isCreatorReport(data);
  const pages = [data.cover];
  const pictureList = (ids) =>
    ids.slice(0, 3).map((n) => ({
      n,
      caption: photos[n].author
        ? "@" + photos[n].author
        : L("收藏作品", "Saved post"),
    }));
  const profile =
    insights.persona ||
    (making
      ? {
          name: L("年度创作者", "Creator"),
          note: L(
            `可读投稿覆盖 ${groups.length} 个主题。`,
            `Posts in ${groups.length} topics.`,
          ),
          ids: [choices[0]],
        }
      : null) ||
    (stats.count >= 3 && groups.length > 1
      ? {
          name:
            groups[0].count > stats.count / 2
              ? L("专注的收藏家", "Deep diver")
              : L("兴趣漫游者", "Curious explorer"),
          note: L(
            `你的 ${stats.count} 条可读收藏跨过 ${groups.length} 个主题，其中「${groups[0].name}」有 ${groups[0].count} 条。`,
            `${stats.count} readable posts across ${groups.length} themes, including ${groups[0].count} in ${groups[0].name}.`,
          ),
          ids: groups.slice(0, 3).map((g) => g.ids[0]),
        }
      : null);
  const cardTitles = {
    film: L("年度镜头", "Frame of the year"),
    liquid: L("我的年度节奏", "My tempo"),
    bubbles: L("我的主题配方", "My mix"),
    journal: profile?.name,
    vinyl: L("今年的主打曲", "My lead single"),
    galaxy: making
      ? L("系列代表作", "My series")
      : L("我的宝藏作者", "A creator I saved"),
    type: L("年度一句话", "My headline"),
    receipt: L("年度回执", "My receipt"),
    tides: L("四季印记", "Seasons"),
    dome: L("我的三格展览", "My exhibition"),
  };
  const cardTitle = cardTitles[data.style] || L("我的年度作品", "My year");
  const state = {
    selected: choices[0],
    choose(n, caption) {
      this.selected = n;
      if (caption) this.caption = caption;
    },
    caption:
      journal && insights.pledge
        ? insights.pledge
        : data.cover.photos[0].caption,
    showImage: true,
    showOwner: false,
    showStats: true,
    showCaption: true,
    showPersona: true,
  };
  const edition = makeEdition(
    data,
    L,
    add,
    inspect,
    button,
    mini,
    sources,
    state,
  );
  pages.push(edition.focus);
  const coverCount = palette.reduce((sum, p) => sum + p.count, 0);
  const modules = {
    overview: data.overview,
    quiz: quiz && {
      kind: "quiz",
      title: L("记忆挑战", "Memory test"),
      note: making
        ? L("你拍得最多的主题是什么？", "Which theme did you publish most?")
        : quiz.kind === "liked"
          ? L(
              "下面哪一类收藏，你每条都点了赞？",
              "Which theme did you like every saved post in?",
            )
          : L("哪一类作品，你收藏得最多？", "Which theme had the most saves?"),
    },
    color: coverCount > 1 && {
      kind: "color",
      title: L("这一年的颜色", "My colors"),
      note: L(
        `从 ${coverCount} 张封面各取一种代表色，按色相归组。挑一个颜色，看看它藏在哪些作品里。`,
        `One color from each of ${coverCount} covers, grouped by hue. Pick a color to explore.`,
      ),
    },
    persona: profile && {
      kind: "persona",
      title: profile.name,
      note: profile.note,
      photos: pictureList(profile.ids),
    },
  };
  const sequences = {
    film: ["stories", "overview", "color"],
    liquid: ["stories", "quiz", "overview"],
    bubbles: ["quiz", "stories", "overview", "persona"],
    journal: ["stories", "color", "persona", "overview"],
    vinyl: ["stories", "persona", "overview"],
    galaxy: ["stories", "overview", "quiz"],
    type: ["stories", "persona", "quiz", "overview"],
    receipt: ["stories", "overview"],
    tides: ["stories", "color", "overview"],
    dome: ["color", "stories", "overview", "persona"],
  };
  for (const name of sequences[data.style]) {
    if (name === "stories") pages.push(...data.chapters);
    else if (modules[name]) pages.push(modules[name]);
  }
  pages.push({
    kind: "pick",
    title: L("带哪一条去明年？", "One to take along"),
    note: L(
      "从这本年报里挑一条，给明年的自己留句话。",
      "Pick a post from this report and leave a note to your future self.",
    ),
  });
  pages.push({
    kind: "share",
    title: L("我的年度纪念卡", "My year in a card"),
  });
  const chapterTitles = {
    edition: data.styleName,
    creator: making ? L("系列创作", "My series") : L("年度作者", "Creator"),
    wish: making
      ? L("下一次拍摄", "Next shoot")
      : L("收藏夹里的愿望", "Wishlist"),
    surprise: L("意想不到的我", "Unexpected"),
    persona: L("年度人格 · 趣味解读", "My style · A playful take"),
    quote: L("年度共鸣", "Resonance"),
    color: L("封面色谱", "Cover colors"),
    quiz: L("猜一猜", "Take a guess"),
    pick: L("留给明年", "Next year"),
    share: L("分享预览", "Share preview"),
  };
  const findGroup = (name) => groups.find((g) => g.name === name);
  function button(parent, cls, text, click) {
    const el = add(parent, "button", cls, text);
    el.type = "button";
    el.onclick = click;
    return el;
  }
  function mini(parent, n) {
    const item = photos[n];
    if (item.src) {
      const image = add(parent, "img");
      image.alt = "";
      image.src = item.src;
    } else add(parent, "span", "paperclip", "✳");
  }
  function sources(parent, ids) {
    parent.replaceChildren();
    for (const n of ids.slice(0, 3)) {
      const item = photos[n];
      const link = button(parent, "source-item", "", () => inspect(n));
      mini(link, n);
      const caption = add(link, "span");
      add(caption, "b", "", item.title || L("无标题", "Untitled"));
      if (item.author) add(caption, "small", "", "@" + item.author);
    }
  }
  function renderQuiz(left, right, page) {
    const answer = findGroup(quiz.answer);
    const ratio = quiz.kind === "liked";
    const front = add(left, "div", "quiz-front");
    add(front, "small", "", L("选出你的答案", "YOUR GUESS"));
    add(front, "strong", "", "?");
    const back = add(left, "div", "quiz-back");
    add(back, "strong", "", answer.name);
    add(
      back,
      "b",
      "",
      ratio
        ? `${answer.liked} / ${answer.count}`
        : `${answer.count} / ${stats.count}`,
    );
    add(
      back,
      "p",
      "",
      ratio
        ? L("同时点赞 / 收藏", "Liked and saved / Saved")
        : L("该主题 / 可读作品", "Theme / Readable posts"),
    );
    sources(add(back, "div", "sources"), answer.ids);
    const form = add(right, "form", "quiz-form");
    form.setAttribute("aria-label", page.title);
    const field = add(form, "fieldset");
    add(field, "legend", "", page.note);
    const result = add(right, "p", "result");
    result.setAttribute("role", "status");
    const controls = quiz.options.map((name, index) => {
      const line = add(field, "div", "option");
      const radio = add(line, "input");
      radio.type = "radio";
      radio.id = "guess-" + index;
      radio.name = "guess";
      radio.value = name;
      radio.required = true;
      const label = add(line, "label", "", name);
      label.htmlFor = radio.id;
      const g = findGroup(name);
      add(label, "b", "", ratio ? `${g.liked} / ${g.count}` : g.count);
      return radio;
    });
    add(form, "button", "solid", L("揭晓答案", "Reveal answer")).type =
      "submit";
    form.onsubmit = (e) => {
      e.preventDefault();
      const value = new FormData(form).get("guess");
      const matched = value === answer.name;
      result.textContent =
        (matched ? L("猜对了！", "Correct! ") : L("答案是", "The answer is ")) +
        answer.name +
        (ratio
          ? L(
              `，${answer.count} 条全都点过赞。`,
              `, all ${answer.count} liked.`,
            )
          : L(`，共 ${answer.count} 条。`, `, with ${answer.count} saves.`));
      for (const input of controls) {
        input.disabled = true;
        if (input.value === answer.name)
          input.parentElement.classList.add("winner");
      }
      left.closest("section").classList.add("revealed");
    };
  }
  function renderPalette(left, right) {
    const board = add(left, "div", "spectrum");
    const label = add(right, "div", "tone");
    label.setAttribute("aria-live", "polite");
    const swatches = add(right, "div", "swatches");
    const list = add(right, "div", "sources");
    const sorted = palette.flatMap((g) => g.ids.map((n) => [n, g.hex]));
    board.style.setProperty(
      "--columns",
      Math.max(2, Math.ceil(Math.sqrt(sorted.length * 0.8))),
    );
    for (const [n, hex] of sorted) {
      const tile = button(board, "tile", "", () => inspect(n));
      tile.ariaLabel = photos[n].title || String(n);
      tile.style.setProperty("--tone", hex);
      mini(tile, n);
    }
    function select(group) {
      label.textContent = `${group.hex}   ·   ${group.count} / ${coverCount}`;
      [...board.children].forEach((el, i) =>
        el.classList.toggle("dim", sorted[i][1] !== group.hex),
      );
      [...swatches.children].forEach(
        (el, i) => (el.ariaPressed = String(palette[i] === group)),
      );
      sources(list, group.ids);
    }
    for (const group of palette) {
      const chip = button(swatches, "swatch", "", () => select(group));
      chip.style.setProperty("--tone", group.hex);
      chip.ariaLabel = group.hex;
      chip.title = group.hex;
    }
    select(palette[0]);
  }
  let repaint = () => {};
  function renderPicker(left, right) {
    const preview = add(left, "div", "chosen");
    const author = add(preview, "p");
    const holder = add(preview, "div");
    const copy = add(preview, "strong");
    const form = add(right, "form", "pick-form");
    form.setAttribute("aria-label", L("选择作品", "Choose a post"));
    form.onsubmit = (e) => e.preventDefault();
    const field = add(form, "fieldset");
    add(field, "legend", "", L("选一张封面", "Pick a cover"));
    const rail = add(field, "div", "rail");
    function select(n) {
      const item = photos[n];
      state.selected = n;
      if (state.triptych)
        state.triptych = [...new Set([n, ...state.triptych])].slice(0, 3);
      if (!state.edited && !journal) {
        state.caption = Array.from(item.title || item.topic)
          .slice(0, 24)
          .join("");
        input.value = state.caption;
      }
      holder.replaceChildren();
      mini(holder, n);
      author.textContent = item.author
        ? "@" + item.author
        : L("我的作品", "My post");
      copy.textContent = item.title || L("无标题", "Untitled");
      repaint();
    }
    for (const n of choices) {
      const radio = add(rail, "input", "sr");
      radio.id = "cover-" + n;
      radio.name = "cover";
      radio.type = "radio";
      radio.value = n;
      radio.checked = n === state.selected;
      const label = add(rail, "label");
      label.htmlFor = radio.id;
      label.title = photos[n].title || String(n);
      mini(label, n);
      add(label, "span", "sr", label.title);
      radio.onchange = () => {
        select(n);
        label.scrollIntoView({ block: "nearest", inline: "nearest" });
      };
    }
    const label = add(form, "label", "", L("给明年留句话", "My note"));
    label.htmlFor = "pledge";
    const input = add(form, "input");
    input.type = "text";
    input.id = "pledge";
    input.name = "pledge";
    input.maxLength = 48;
    input.value = state.caption;
    input.autocomplete = "off";
    input.oninput = () => {
      state.edited = true;
      state.caption = input.value;
      repaint();
    };
    state.choose = (n, caption) => {
      rail.querySelector("#cover-" + n).checked = true;
      if (caption) {
        state.edited = true;
        input.value = caption;
        state.caption = caption;
      }
      select(n);
    };
    select(state.selected);
  }
  function renderShare(left, right) {
    const card = add(left, "canvas", "souvenir");
    card.width = 1080;
    card.height = 1440;
    card.ariaLabel = L("纪念卡预览", "Card preview");
    const form = add(right, "form", "sharing");
    form.setAttribute("aria-label", L("编辑纪念卡", "Customize card"));
    const field = add(form, "fieldset");
    add(field, "legend", "", L("选择卡片上展示的内容", "Choose what to show"));
    for (const [key, name] of [
      ["showPersona", L("年度称号", "Year title")],
      ["showImage", L("所选封面", "Cover")],
      ["showOwner", L("本人昵称", "My name")],
      ["showStats", L("统计数字", "Statistics")],
      ["showCaption", L("我的留言", "Note")],
    ]) {
      if (
        (key === "showOwner" && !data.owner) ||
        (key === "showImage" && !choices.some((n) => photos[n].src))
      )
        continue;
      const row = add(field, "div", "option");
      const input = add(row, "input");
      input.type = "checkbox";
      input.name = key;
      input.id = key;
      input.checked = state[key];
      add(row, "label", "", name).htmlFor = key;
      input.onchange = () => {
        state[key] = input.checked;
        repaint();
      };
    }
    button(form, "change", L("← 换封面或改留言", "← Edit cover and note"), () =>
      turn(pages.length - 2),
    );
    add(form, "button", "solid", L("保存纪念卡 PNG", "Save card PNG")).type =
      "submit";
    const status = add(right, "p", "result");
    status.setAttribute("role", "status");
    const images = {};
    const load = Promise.all(
      choices.map(async (n) => {
        const image = new Image();
        if (!photos[n].src) return;
        image.src = photos[n].src;
        try {
          await image.decode();
          images[n] = image;
        } catch {}
      }),
    );
    repaint = () => {
      const css = getComputedStyle(left);
      const token = (key) => css.getPropertyValue(key).trim();
      const bg = token("--panel"),
        fg = token("--text"),
        accent = token("--accent");
      const ctx = card.getContext("2d");
      ctx.setTransform(2, 0, 0, 2, 0, 0);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 540, 720);
      function text(value, y, size, color = fg, width = 451) {
        ctx.font = `700 ${size}px ${journal ? "KaiTi,Georgia" : "Arial"},"Microsoft YaHei",sans-serif`;
        ctx.fillStyle = color;
        ctx.textAlign = "center";
        ctx.fillText(value, 270, y, width);
      }
      ornament(ctx, data.style, accent);
      text(
        [
          data.sample ? L("样例", "Sample") : null,
          state.showOwner ? data.owner : "",
          data.year,
          making ? "CREATOR" : "DOUYIN",
        ]
          .filter(Boolean)
          .join("   /   "),
        49,
        17,
        accent,
      );
      const image = state.showImage && images[state.selected];
      const panel = [...new Set([state.selected, ...(state.triptych || [])])]
        .slice(0, 3)
        .map((n) => images[n])
        .filter(Boolean);
      if (image && data.style === "dome" && panel.length > 1) {
        const cell = 450 / panel.length;
        panel.forEach((pic, i) => {
          const w = cell - 6,
            h = 263,
            scale = Math.max(w / pic.width, h / pic.height);
          ctx.drawImage(
            pic,
            (pic.width - w / scale) / 2,
            (pic.height - h / scale) / 2,
            w / scale,
            h / scale,
            48 + i * cell,
            109 + (i % 2) * 24,
            w,
            h,
          );
        });
      } else if (image) {
        ctx.save();
        ctx.translate(270, 252);
        ctx.rotate(journal ? -0.05 : data.style === "type" ? -0.09 : 0);
        const ratio = ["galaxy", "vinyl", "bubbles", "liquid"].includes(
          data.style,
        )
          ? 1
          : Math.min(1.35, Math.max(0.76, image.width / image.height));
        const width = 308 * ratio;
        if (["galaxy", "vinyl", "bubbles", "liquid"].includes(data.style)) {
          ctx.beginPath();
          ctx.arc(0, 0, Math.min(width / 2, 154), 0, Math.PI * 2);
          ctx.clip();
        }
        ctx.fillStyle = journal ? "#fffdf3" : accent;
        ctx.fillRect(-width / 2 - 8, -163, width + 16, 326);
        const scale = Math.max(width / image.width, 308 / image.height);
        const w = width / scale,
          h = 308 / scale;
        ctx.drawImage(
          image,
          (image.width - w) / 2,
          (image.height - h) / 2,
          w,
          h,
          -width / 2,
          -154,
          width,
          308,
        );
        if (journal) {
          ctx.fillStyle = "#d5b476ad";
          ctx.fillRect(-57, -174, 114, 31);
        }
        ctx.restore();
      } else {
        const shades = palette.length
          ? palette.map((g) => g.hex)
          : [accent, fg, accent];
        shades.forEach((color, i) => {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(270, 244, 159 - (i * 140) / shades.length, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(270, 244, 64, 0, Math.PI * 2);
        ctx.fill();
        text("✳", 268, 70, fg);
      }
      text(
        state.showPersona
          ? data.style === "dome"
            ? L("我的作品展", "My exhibition")
            : cardTitle
          : making
            ? L("我的年度创作", "My year in posts")
            : L("我的年度收藏", "My saved year"),
        486,
        46,
      );
      if (state.showCaption && state.caption) {
        const chars = Array.from(state.caption);
        const split =
          chars.length > 19 ? Math.ceil(chars.length / 2) : chars.length;
        ctx.save();
        if (data.style === "type" && state.layout === 1) {
          ctx.translate(270, 533);
          ctx.rotate(-0.06);
          ctx.translate(-270, -533);
        }
        if (data.style === "type" && state.layout === 2) {
          ctx.fillStyle = fg;
          ctx.fillRect(24, 506, 492, 67);
        }
        const captionColor =
          data.style === "type" && state.layout === 2 ? bg : fg;
        text(chars.slice(0, split).join(""), 534, 23, captionColor);
        text(chars.slice(split).join(""), 565, 23, captionColor);
        ctx.restore();
      }
      if (state.showStats) {
        const metrics = cardMetrics(data, L, state);
        for (let i = 0; i < 3; i++) {
          ctx.save();
          ctx.translate((i - 1) * 155, 0);
          text(metrics[i][0], 641, 42, accent, 140);
          text(metrics[i][1], 671, 16, fg, 140);
          ctx.restore();
        }
      } else {
        text(data.styleName, 648, 20, accent);
      }
      status.textContent = "";
    };
    form.onsubmit = async (e) => {
      e.preventDefault();
      await load;
      repaint();
      const link = document.createElement("a");
      link.download = `Douyin-${data.year}-${data.style}.png`;
      link.href = card.toDataURL("image/png");
      link.click();
      status.textContent = L(
        "已生成 1080 × 1440 图片",
        "1080 × 1440 image ready",
      );
    };
    state.refresh = repaint;
    window.cardReady = load.then(repaint);
    repaint();
  }
  function mount(section, page, i) {
    if (!["edition", "quiz", "color", "pick", "share"].includes(page.kind))
      return false;
    section.classList.add("special", page.kind);
    section.dataset.theme = data.style;
    const left = add(section, "div", "feature");
    const right = add(section, "div", "explain");
    add(
      right,
      "small",
      "eyebrow",
      `${chapterTitles[page.kind]}     /     ${String(i + 1).padStart(2, "0")}`,
    );
    add(right, "h2", "", page.title);
    if (page.note && page.kind !== "quiz") add(right, "p", "intro", page.note);
    ({
      edition: edition.render,
      quiz: renderQuiz,
      color: renderPalette,
      pick: renderPicker,
      share: renderShare,
    })[page.kind](left, right, page);
    return true;
  }
  return {
    pages,
    mount,
    chapter: (page) => chapterTitles[page.role || page.kind],
  };
}
// Draw an original motif for the chosen edition. No other post is drawn into the exported bitmap.
function ornament(ctx, style, accent) {
  ctx.save();
  ctx.translate(270, 252);
  ctx.fillStyle = accent;
  ctx.strokeStyle = accent;
  function ring(radius, width = 1) {
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, 2 * Math.PI);
    ctx.stroke();
  }
  if (style === "journal") {
    ctx.globalAlpha = 0.095;
    for (let x = -270; x <= 470; x += 24) {
      ctx.fillRect(x, -252, 1, 720);
      ctx.fillRect(-270, x, 540, 1);
    }
    ctx.globalAlpha = 0.9;
    ctx.font = "44px Georgia";
    ctx.fillText("✳", -230, 126);
    ctx.fillText("✳", 173, -111);
  } else if (style === "film") {
    ctx.rotate(-0.07);
    ctx.fillStyle = "#100c0b";
    ctx.fillRect(-330, -179, 660, 358);
    ctx.fillStyle = "#ffe9ba";
    for (let i = -10; i < 11; i++)
      for (const y of [-175, 163]) ctx.fillRect(30 * i, y, 17, 11);
  } else if (style === "liquid") {
    const metal = ctx.createLinearGradient(-200, -100, 180, 150);
    [
      "#524a9b",
      "#ebaffe",
      "#fff",
      "#7762db",
      "#e6c3ff",
      "#322078",
      "#adb4ff",
    ].forEach((color, i) => metal.addColorStop(i / 6, color));
    ctx.strokeStyle = metal;
    ring(171, 28);
    ctx.strokeStyle = accent;
    ring(193);
    for (let i = 0; i < 60; i++) {
      ctx.rotate(Math.PI / 30);
      ctx.fillRect(-1, 177, 2, i % 5 === 0 ? 13 : 5);
    }
  } else if (style === "bubbles") {
    for (const [x, y, r, color] of [
      [-157, 91, 69, "#f29bd8"],
      [152, -97, 76, "#e5ff3d"],
      [-166, -88, 44, "#8df8ff"],
      [180, 104, 37, "#ff914f"],
    ]) {
      const shade = ctx.createRadialGradient(
        x - r * 0.4,
        y - r * 0.5,
        2,
        x,
        y,
        r,
      );
      shade.addColorStop(0, "#ffffff");
      shade.addColorStop(0.65, color);
      shade.addColorStop(1, color + "aa");
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 2 * Math.PI);
      ctx.fill();
    }
    ring(157, 7);
  } else if (style === "vinyl") {
    ctx.beginPath();
    ctx.arc(0, 0, 195, 0, 2 * Math.PI);
    ctx.fillStyle = "#101014";
    ctx.fill();
    ctx.strokeStyle = "#55525d";
    for (let i = 159; i < 194; i += 3) ring(i);
    ctx.strokeStyle = accent;
    ring(155, 6);
    ctx.rotate(0.4);
    ctx.fillStyle = "#e2dfdf";
    ctx.fillRect(149, -214, 10, 192);
    ctx.fillStyle = accent;
    ctx.fillRect(140, -44, 27, 38);
  } else if (style === "galaxy") {
    for (let i = 0; i < 68; i++) {
      const x = 244 * Math.sin(i * 3.89),
        y = 173 * Math.cos(i * 1.06);
      ctx.fillRect(x, y, (i % 3) + 1, (i % 3) + 1);
    }
    ctx.shadowColor = accent;
    ctx.shadowBlur = 12;
    ring(157, 3);
    ring(170);
    ctx.rotate(-0.44);
    ctx.beginPath();
    ctx.ellipse(0, 0, 250, 77, 0, 0, 2 * Math.PI);
    ctx.stroke();
  } else if (style === "type") {
    ctx.fillStyle = "#ff432a";
    for (let i = 0; i < 30; i++) {
      ctx.rotate(Math.PI / 15);
      ctx.beginPath();
      ctx.moveTo(-35, 106);
      ctx.lineTo(0, i % 3 === 1 ? 208 : 185);
      ctx.lineTo(35, 106);
      ctx.fill();
    }
  } else if (style === "receipt") {
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(-231, -175);
    ctx.lineTo(231, -175);
    ctx.moveTo(-231, 175);
    ctx.lineTo(231, 175);
    ctx.stroke();
    for (let i = -42; i < 43; i++) {
      ctx.fillStyle = "#141615";
      ctx.fillRect(i * 5, 436, i % 3 === 0 ? 3 : 1.4, 18);
    }
  } else if (style === "tides") {
    ctx.fillStyle = "#ff7845";
    ctx.beginPath();
    ctx.arc(108, -73, 91, 0, 2 * Math.PI);
    ctx.fill();
    ctx.strokeStyle = "#1f787c";
    for (let j = 0; j < 17; j++) {
      ctx.beginPath();
      for (let x = -280; x < 286; x += 5)
        ctx.lineTo(
          x,
          52 +
            j * 6 +
            22 * Math.sin(x * 0.032 + j * 0.09) +
            16 * Math.sin(x * 0.019),
        );
      ctx.stroke();
    }
  } else if (style === "dome") {
    for (let i = 0; i < 53; i++) {
      ctx.save();
      ctx.translate(222 * Math.cos(i * 0.48), 177 * Math.sin(i * 0.72));
      ctx.rotate(i);
      ctx.fillStyle = ["#ff9162", "#daacff", accent, "#fff"][i % 4];
      ctx.fillRect(-3, -8, 6, 16);
      ctx.restore();
    }
  }
  ctx.restore();
}
