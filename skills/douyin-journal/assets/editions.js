const isCreatorReport = (data) => data.mode === "creator";
function monthlyBasis(data, L) {
  return data.historyScope === "verified" ? L("已核对 ID", "Verified IDs") : L("可读样本", "Readable sample");
}
function coverageNotes(data, L) {
  const s = data.stats;
  const period = `${data.year}-01-01 — ${data.end}`;
  const counts = L(
    `数据覆盖（UTC+8）${period}：${s.total} 条去重记录，${s.count} 条可读，${s.unreadable} 条不可读或未提供详情。`,
    `Coverage (UTC+8) ${period}: ${s.total} unique records, ${s.count} readable, ${s.unreadable} without details.`,
  );
  const dates = isCreatorReport(data)
    ? L(`可读投稿中，${s.dateKnown}/${s.count} 条有确切日期。`, `Exact dates: ${s.dateKnown}/${s.count} readable posts.`)
    : "";
  const months = data.historyScope
    ? L(`月度统计：${monthlyBasis(data, L)}。`, `Monthly counts: ${monthlyBasis(data, L)}.`)
    : L("可读作品的月份资料不齐，不展示月度趋势。", "Monthly trends are hidden because month data is incomplete.");
  const monthCoverage = L(`月份已知：${s.monthKnown}/${s.count} 条可读作品。`, `Known month: ${s.monthKnown}/${s.count} readable posts.`);
  const metricNames = {
    views: L("播放", "Views"), likes: L("赞", "Likes"), comments: L("评论", "Comments"),
    saves: L("收藏", "Saves"), shares: L("分享", "Shares"),
  };
  const metrics = Object.entries(data.metrics).map(([k, info]) => `${metricNames[k]} ${info.known}/${s.count}`);
  return [counts, [dates, monthCoverage, months].filter(Boolean).join(" "),
    metrics.length ? L(`作品查询时累计指标覆盖：${metrics.join("、")}。`, `Lifetime metrics at snapshot, coverage: ${metrics.join(", ")}.`) : ""].filter(Boolean);
}
function reportMetrics(data, L) {
  const s = data.stats;
  if (isCreatorReport(data))
    return [
      [s.count, L("可读投稿", "Readable posts")],
      [s.topics, L("创作主题", "Topics")],
      [s.publishedMonths ?? "—", (data.historyScope ? L(`活跃月 · ${monthlyBasis(data, L)}`, `Active months · ${monthlyBasis(data, L)}`) : L("活跃月", "Active months"))],
      [
        data.metrics.likes?.known === s.count ? data.metrics.likes.total : "—",
        L("作品累计获赞", "Lifetime likes"),
      ],
    ];
  return [
    [s.total, L("收藏记录", "Saves")],
    [s.count, L("可读作品", "Posts")],
    [s.authors || "—", L("可识别作者", "Creators")],
    [s.known ? s.liked : "—", L("也点了赞", "Also liked")],
  ];
}
function reportHeader(data, L) {
  return [
    data.sample ? L("虚构样例", "Sample") : null,
    data.owner,
    data.year,
    isCreatorReport(data) ? L("创作年报", "Creator") : L("收藏年报", "Saves"),
    data.styleName,
  ]
    .filter(Boolean)
    .join(" · ");
}
function postFacts(item, data, L) {
  const details = [];
  if (item.published) details.push(item.published);
  else if (item.month)
    details.push(
      isCreatorReport(data)
        ? L(`${item.month} 月发布`, `Published in month ${item.month}`)
        : L(`${item.month} 月收藏`, `Saved in month ${item.month}`),
    );
  if (item.liked === true) details.push(L("♥ 也点过赞", "♥ Also liked"));
  const metrics = [
    ["views", "播放", "plays"],
    ["likes", "赞", "likes"],
    ["comments", "评论", "comments"],
    ["saves", "收藏", "saves"],
    ["shares", "分享", "shares"],
  ]
    .filter(([k]) => item[k] != null)
    .map(([k, zh, en]) => `${item[k].toLocaleString()} ${L(zh, en)}`);
  if (metrics.length)
    details.push(L("作品累计", "Lifetime") + " · " + metrics.join(" / "));
  return details.join(" · ");
}
function makeEdition(data, L, add, inspect, button, mini, sources, state) {
  const creator = isCreatorReport(data),
    { photos, groups, metrics, history, style } = data;
  const ids = Object.keys(photos).map(Number);
  const order = ids
    .slice()
    .sort(
      (a, b) =>
        (photos[a].month ?? 13) - (photos[b].month ?? 13) ||
        (photos[a].published || "").localeCompare(photos[b].published || ""),
    );
  const caption = (n) => photos[n].title || photos[n].topic;
  const month = (m) =>
    L(
      m + " 月",
      new Date(2026, m - 1, 1).toLocaleString("en", { month: "short" }),
    );
  const sourceName = (n) =>
    photos[n].published ||
    [photos[n].month ? month(photos[n].month) : "", photos[n].topic]
      .filter(Boolean)
      .join(" · ");
  const focusTitles = {
    film: L("逐帧回放", "Frame by frame"),
    liquid: L("拨动时间指针", "Turn the dial"),
    bubbles: L("试试混搭", "Mix two themes"),
    journal: L("给这一页留张便签", "A note to keep"),
    vinyl: L("今天的主打曲", "Select a single"),
    galaxy: creator
      ? L("系列之间", "Connected series")
      : L("循着作者找作品", "Follow a creator"),
    type: L("把一句话做成海报", "A line in type"),
    receipt: L("对一对这笔账", "Sort the receipt"),
    tides: history.length
      ? L("四季潮汐", "Across seasons")
      : L("冷暖之间", "Color tides"),
    dome: L("策展人是你", "Curate your wall"),
  };
  const instructions = {
    film: history.length
      ? L(
          "按月份拖动进度条，选一帧做片尾。",
          "Scrub the months and choose your closing shot.",
        )
      : L(
          "拖动胶片，挑一个收尾镜头。",
          "Scrub the strip to choose a closing shot.",
        ),
    liquid: history.length
      ? L(
          "点选月份查看记录，数字是当月作品数。",
          "Turn the dial to browse the months.",
        )
      : L("按主题转动表盘，查看作品。", "Turn the dial to browse themes."),
    bubbles: L(
      "任选两个主题，看看哪两条作品会碰面。",
      "Choose two topics to pair their posts.",
    ),
    journal: L(
      "写下看到它时想到的事，便签会带到最后的纪念卡。",
      "Write a thought to take to your final card.",
    ),
    vinyl: L(
      "按主题翻面，给这张专辑选一首主打。",
      "Flip the record to pick your lead track.",
    ),
    galaxy: creator
      ? L(
          "每条轨道是一组创作，切换看看代表作。",
          "Switch orbits to see a series.",
        )
      : L(
          "点选一位作者，查看入册的作品。",
          "Pick a creator to explore their posts.",
        ),
    type: L(
      "从作品标题取一句话，试试三种排版。",
      "Choose a headline and try three layouts.",
    ),
    receipt: L(
      "切换列名重新排序。互动数字为作品累计值，小票列出前 3 和末 2 条。",
      "Sort by metric. Lifetime totals are compared only where known.",
    ),
    tides: history.length
      ? L("点击一个季度，看潮起潮落。", "Pick a quarter to see its months.")
      : L("按主题翻阅这组画面。", "Browse these images by theme."),
    dome: L(
      "点三张以内的照片，按你喜欢的顺序排好。首张会成为纪念卡封面。",
      "Choose up to three images. The first becomes your cover.",
    ),
  };
  if (groups.length === 1 && style === "bubbles")
    instructions.bubbles = L(
      "点气泡，看看这个主题的代表作品。",
      "Open this topic’s featured post.",
    );
  if (!Object.keys(metrics).length && style === "receipt")
    instructions.receipt = L(
      "按主题核对数量。点击条目查看作品。",
      "Open a line to view its featured post.",
    );
  const focus = {
    kind: "edition",
    title: focusTitles[style],
    note: instructions[style],
  };
  const selection = [...new Set(data.cover.photos.map((p) => p.n))];
  if (style === "dome") state.triptych = selection.slice();
  function action(el, label, onClick) {
    return button(el, "edition-action", label, onClick);
  }
  function groupButtons(el, labels, go) {
    const tabs = add(el, "div", "edition-tabs");
    const set = (i) => {
      [...tabs.children].forEach(
        (node, k) => (node.ariaPressed = String(k === i)),
      );
      go(i);
    };
    labels.forEach((name, i) =>
      button(tabs, "edition-tab", name, () => set(i)),
    );
    set(0);
    return tabs;
  }
  function poster(parent, n, tag = "") {
    parent.replaceChildren();
    const tile = button(parent, "big-frame", "", () => inspect(n));
    mini(tile, n);
    tile.ariaLabel = caption(n);
    if (tag) add(tile, "small", "", tag);
    add(parent, "b", "frame-caption", caption(n));
    return tile;
  }
  function use(n, btn) {
    state.choose(n);
    btn.textContent = L("✓ 已选作封面", "✓ Selected");
  }
  function film(left, right) {
    const scene = add(left, "div", "frame-window");
    let idx = 0;
    const number = add(right, "b", "edition-number");
    const range = add(right, "input", "scrubber");
    range.type = "range";
    range.min = 0;
    range.max = order.length - 1;
    range.value = 0;
    range.ariaLabel = L("胶片位置", "Frame");
    const strip = add(right, "div", "mini-strip");
    const choose = action(right, "", () => use(order[idx], choose));
    function move(i) {
      idx = i;
      range.value = i;
      const n = order[i];
      poster(scene, n, sourceName(n));
      number.textContent = `${String(i + 1).padStart(2, "0")} / ${order.length}`;
      choose.textContent = L("选作纪念卡封面", "Use this frame");
      strip.replaceChildren();
      const start = Math.max(0, Math.min(i - 2, order.length - 5));
      order.slice(start, start + 5).forEach((key, j) => {
        const btn = button(strip, "", "", () => move(start + j));
        btn.ariaLabel = caption(key);
        btn.ariaPressed = String(key === n);
        mini(btn, key);
      });
    }
    range.oninput = () => move(Number(range.value));
    move(0);
  }
  function liquid(left, right) {
    const list = history.length ? history : groups;
    const dial = add(left, "div", "year-dial");
    const clock = add(dial, "div", "dial-hand");
    const value = add(dial, "strong");
    const name = add(dial, "span");
    const listBox = add(right, "div", "sources");
    const markers = list.map((g, i) => {
      const btn = button(
        dial,
        "dial-choice",
        history.length ? g.month : i + 1,
        () => select(i),
      );
      const a = (i * Math.PI * 2) / list.length;
      btn.style.left = 50 + 42 * Math.sin(a) + "%";
      btn.style.top = 50 - 42 * Math.cos(a) + "%";
      btn.ariaLabel = history.length ? month(g.month) : g.name;
      return btn;
    });
    function select(i) {
      const g = list[i];
      if (state.refresh && g.ids.length) state.choose(g.ids[0]);
      clock.style.rotate = `${(360 * i) / list.length}deg`;
      value.textContent = g.count;
      name.textContent =
        history.length ? `${month(g.month)} · ${monthlyBasis(data, L)}` : g.name;
      markers.forEach((btn, k) => (btn.ariaPressed = String(i === k)));
      sources(listBox, g.ids);
      if (!g.ids.length)
        add(
          listBox,
          "p",
          "",
          L("这个月没有可读作品。", "No readable posts this month."),
        );
    }
    select(
      list.findIndex((g) => g.count === Math.max(...list.map((v) => v.count))),
    );
  }
  function bubbles(left, right) {
    const picked = [];
    const stage = add(left, "div", "pair");
    const menu = add(right, "div", "edition-tabs");
    const line = add(right, "p", "blend");
    function refresh() {
      stage.replaceChildren();
      [...menu.children].forEach(
        (btn, i) => (btn.ariaPressed = String(picked.includes(i))),
      );
      for (const i of picked) {
        const g = groups[i];
        const n = g.ids[0];
        const el = button(stage, "pair-shot", "", () => inspect(n));
        mini(el, n);
        add(el, "span", "", g.name + " × " + g.count);
      }
      if (state.refresh) state.choose(groups[picked.at(-1)].ids[0]);
      const n = picked.reduce((sum, i) => sum + groups[i].count, 0);
      line.textContent = L(
        `这组搭配占 ${n} / ${data.stats.count} 条作品。`,
        `Your mix holds ${n} of ${data.stats.count} posts.`,
      );
    }
    groups.forEach((g, i) =>
      button(menu, "edition-tab", g.name, () => {
        if (picked.includes(i)) {
          if (picked.length > 1) picked.splice(picked.indexOf(i), 1);
        } else {
          if (picked.length === 2) picked.shift();
          picked.push(i);
        }
        refresh();
      }),
    );
    picked.push(0);
    if (groups.length > 1) picked.push(groups.length - 1);
    refresh();
  }
  function journal(left, right) {
    const frame = add(left, "div", "frame-window");
    let i = 0;
    const list = [...new Set([...data.closing.photos.map((p) => p.n), ...ids])];
    const note = add(right, "textarea", "memo");
    note.rows = 3;
    note.maxLength = 48;
    note.ariaLabel = L("写便签", "Memo");
    note.placeholder = L("写下一句想留住的话…", "A thought to keep…");
    const row = add(right, "div", "edition-tabs");
    action(row, L("换一张", "Another photo"), () => {
      i = (i + 1) % list.length;
      update();
    });
    const post = action(row, "", () => {
      state.choose(list[i], note.value);
      post.textContent = L("✓ 已贴好", "✓ Pinned");
    });
    function update() {
      poster(frame, list[i], sourceName(list[i]));
      post.textContent = L("贴到纪念卡", "Pin to card");
    }
    note.oninput = () => (post.textContent = L("贴到纪念卡", "Pin to card"));
    update();
  }
  function vinyl(left, right) {
    const record = add(left, "div", "disc");
    const captionNode = add(left, "b", "frame-caption");
    const tracks = add(right, "div", "tracks");
    const sideNames = [groups[0], groups.at(-1)].slice(
      0,
      Math.min(2, groups.length),
    );
    const tabs = groupButtons(
      right,
      sideNames.map((g, i) => `${i ? "B" : "A"}  /  ${g.name}`),
      (i) => {
        tracks.replaceChildren();
        const play = (n) => {
          record.replaceChildren();
          mini(record, n);
          captionNode.textContent = caption(n);
          state.choose(n);
          [...tracks.children].forEach(
            (el) => (el.ariaPressed = String(el.dataset.id === String(n))),
          );
        };
        for (const [k, n] of sideNames[i].ids.slice(0, 5).entries()) {
          const btn = button(tracks, "track", `0${k + 1}   ${caption(n)}`, () =>
            play(n),
          );
          btn.dataset.id = n;
        }
        const n = sideNames[i].ids[0];
        record.replaceChildren();
        mini(record, n);
        captionNode.textContent = caption(n);
      },
    );
    tracks.before(tabs);
  }
  function galaxy(left, right) {
    const names = new Map();
    for (const n of ids) {
      const row = photos[n],
        name = creator ? row.topic : row.author || row.topic;
      const key = creator ? name : (row.by ?? name);
      if (!names.has(key)) names.set(key, { name, ids: [] });
      names.get(key).ids.push(n);
    }
    const stars = [...names.values()].sort(
      (a, b) => b.ids.length - a.ids.length,
    );
    const sky = add(left, "div", "orbits");
    const core = add(sky, "b");
    const name = add(right, "strong", "star-name");
    const list = add(right, "div", "sources");
    const selector = add(right, "select", "star-list");
    selector.ariaLabel = L("切换轨道", "Orbit");
    function select(i) {
      const star = stars[i];
      if (state.refresh) state.choose(star.ids[0]);
      core.textContent = creator
        ? groups.find((g) => g.name === star.name)?.count || star.ids.length
        : star.ids.length;
      name.textContent = (creator ? "" : "@") + star.name;
      selector.value = i;
      sources(list, star.ids);
      [...sky.querySelectorAll("button")].forEach(
        (el, j) => (el.ariaPressed = String(i === j)),
      );
    }
    stars.forEach((star, i) => {
      const opt = add(selector, "option", "", star.name);
      opt.value = i;
      if (i > 9) return;
      const ang = (i * 2 * Math.PI) / Math.min(10, stars.length);
      const b = button(sky, "star", "", () => select(i));
      b.style.left = 50 + 40 * Math.sin(ang) + "%";
      b.style.top = 50 - 40 * Math.cos(ang) + "%";
      b.ariaLabel = star.name;
      mini(b, star.ids[0]);
    });
    selector.onchange = () => select(+selector.value);
    select(0);
  }
  function type(left, right) {
    const headline = add(left, "div", "wordart");
    const list = add(right, "div", "tracks");
    const words = ids
      .filter((n) => photos[n].title.trim())
      .sort((a, b) => caption(a).length - caption(b).length);
    let current = words[0] || ids[0];
    function pick(n) {
      current = n;
      headline.textContent = Array.from(caption(n)).slice(0, 21).join("");
      [...list.children].forEach(
        (el) => (el.ariaPressed = String(+el.dataset.id === n)),
      );
    }
    for (const n of (words.length ? words : ids).slice(0, 5)) {
      const el = button(list, "track", caption(n), () => pick(n));
      el.dataset.id = n;
    }
    groupButtons(
      right,
      [L("重叠", "Echo"), L("倾斜", "Slant"), L("反白", "Invert")],
      (i) => {
        headline.dataset.layout = i;
        state.layout = i;
        state.refresh?.();
      },
    );
    action(right, L("用作卡片留言", "Pin this line"), () =>
      state.choose(current, headline.textContent),
    );
    pick(current);
  }
  function receipt(left, right) {
    const paper = add(left, "div", "invoice");
    add(
      paper,
      "b",
      "",
      creator ? "CREATOR / " + data.year : "DOUYIN / " + data.year,
    );
    const labels = {
      likes: L("点赞", "Likes"),
      comments: L("评论", "Comments"),
      saves: L("收藏", "Saves"),
      shares: L("分享", "Shares"),
      views: L("播放", "Views"),
    };
    const keys = Object.keys(metrics);
    const body = add(paper, "div", "lines");
    const figure = add(right, "b", "edition-number");
    const desc = add(right, "p", "bill-note");
    if (!keys.length) {
      for (const g of groups) {
        const row = button(body, "bill-row", g.name, () => inspect(g.ids[0]));
        add(row, "b", "", g.count);
      }
      figure.textContent = data.stats.count;
      desc.textContent = L(
        "按主题列出可读作品数量。",
        "Readable posts per theme.",
      );
      return;
    }
    groupButtons(
      right,
      keys.map((k) => labels[k]),
      (i) => {
        const k = keys[i];
        const info = metrics[k];
        const pool = ids
          .filter((n) => photos[n][k] != null)
          .sort((a, b) => photos[b][k] - photos[a][k]);
        body.replaceChildren();
        if (state.refresh) state.choose(pool[0]);
        [...new Set([...pool.slice(0, 3), ...pool.slice(-2)])].forEach((n) => {
          const row = button(body, "bill-row", "", () => inspect(n));
          add(row, "span", "", caption(n));
          add(row, "b", "", photos[n][k].toLocaleString());
        });
        figure.textContent = (
          creator ? info.total : photos[pool[0]][k]
        ).toLocaleString();
        desc.textContent = creator
          ? L(
              `${info.known} 条作品查询时累计${labels[k]}数。`,
              `Lifetime ${labels[k]} across ${info.known} posts at snapshot.`,
            )
          : L(
              `${info.known} 条作品中最高的${labels[k]}数。`,
              `Highest ${labels[k]} among ${info.known} posts.`,
            );
      },
    );
    add(paper, "div", "barcode");
  }
  function tides(left, right) {
    const landscape = add(left, "div", "season");
    const monthList = add(right, "div", "month-bars");
    const list = add(right, "div", "sources");
    if (history.length) add(right, "p", "", monthlyBasis(data, L));
    const quarters = history.length
      ? Array.from({ length: Math.ceil(history.length / 3) }, (_, q) =>
          history.slice(3 * q, 3 * q + 3),
        )
      : groups.map((g) => [g]);
    const max = Math.max(
      ...(history.length ? history : groups).map((g) => g.count),
    );
    const tabs = groupButtons(
      right,
      quarters.map((q, i) => (history.length ? "Q" + (i + 1) : q[0].name)),
      (index) => {
        const q = quarters[index];
        landscape.dataset.season = index % 4;
        const photos = q.flatMap((g) => g.ids);
        if (state.refresh && photos.length) state.choose(photos[0]);
        landscape.replaceChildren();
        if (photos.length) mini(landscape, photos[0]);
        add(
          landscape,
          "b",
          "",
          history.length
            ? `Q${index + 1}   /   ${q.reduce((sum, g) => sum + g.count, 0)}`
            : q[0].name,
        );
        monthList.replaceChildren();
        for (const g of q) {
          const line = add(monthList, "div", "month");
          add(line, "span", "", g.name || month(g.month));
          add(line, "i").style.width = (g.count / max) * 100 + "%";
          add(line, "b", "", g.count);
        }
        sources(list, photos.slice(0, 2));
        if (!photos.length)
          add(
            list,
            "p",
            "",
            L("这一季没有可读详情。", "No details this quarter."),
          );
      },
    );
    monthList.before(tabs);
  }
  function dome(left, right) {
    const wall = add(left, "div", "wall");
    const strip = add(right, "div", "selected-art");
    const count = add(right, "b", "selected-count");
    function redraw() {
      strip.replaceChildren();
      for (const n of selection) {
        const b = button(strip, "", "", () => toggle(n));
        mini(b, n);
        b.ariaLabel = L("移除", "Remove") + caption(n);
      }
      [...wall.children].forEach(
        (el, j) => (el.ariaPressed = String(selection.includes(ids[j]))),
      );
      count.textContent = `${selection.length} / 3`;
      state.triptych = selection.slice();
      state.choose(selection[0]);
    }
    function toggle(n) {
      const idx = selection.indexOf(n);
      if (idx >= 0) {
        if (selection.length === 1) return;
        selection.splice(idx, 1);
      } else {
        if (selection.length === 3) selection.shift();
        selection.push(n);
      }
      redraw();
    }
    for (const n of ids) {
      const el = button(wall, "", "", () => toggle(n));
      mini(el, n);
      el.ariaLabel = caption(n);
    }
    redraw();
  }
  const renderers = {
    film,
    liquid,
    bubbles,
    journal,
    vinyl,
    galaxy,
    type,
    receipt,
    tides,
    dome,
  };
  return { focus, render: (left, right) => renderers[style](left, right) };
}
function cardMetrics(data, L, state) {
  const { stats: s, history, style, photos } = data;
  const making = isCreatorReport(data),
    item = photos[state.selected];
  const known = reportMetrics(data, L),
    topics = [s.topics, L("主题", "Themes")];
  const count = [s.count, L("可读作品", "Posts")];
  const selectedMonth = [
    item.month ?? "—",
    making ? L("发布月份", "Published month") : L("收藏月份", "Saved month"),
  ];
  const topicSize = [
    data.groups.find((g) => g.name === item.topic)?.count ?? "—",
    L("同主题作品", "In this theme"),
  ];
  const authorCount = [s.authors, L("作者", "Creators")];
  const basis = monthlyBasis(data, L);
  const monthCount = [s.publishedMonths, L(`活跃月 · ${basis}`, `Active months · ${basis}`)];
  const mode = making ? topics : authorCount;
  const result = [count, mode, topicSize];
  if (style === "receipt") {
    const counters = [
      ["likes", L("累计获赞", "Lifetime likes")],
      ["saves", L("累计被收藏", "Lifetime saves")],
      ["comments", L("累计评论", "Lifetime comments")],
      ["shares", L("累计分享", "Lifetime shares")],
      ["views", L("累计播放", "Lifetime views")],
    ];
    const options = counters
      .filter(([k]) => item[k] != null)
      .map(([k, label]) => [item[k], label]);
    if (options.length) return [...options, ...result].slice(0, 3);
  }
  if (style === "film" && item.month) return [selectedMonth, count, topics];
  if (style === "liquid" && history.length) {
    const peak = Math.max(...history.map((m) => m.count));
    return [
      monthCount,
      [peak, L(`单月最多 · ${basis}`, `Monthly high · ${basis}`)],
      [
        history.find((m) => m.count === peak).month,
        L(`高峰月 · ${basis}`, `Peak month · ${basis}`),
      ],
    ];
  }
  if (style === "tides" && history.length && item.month) {
    const quarter = Math.ceil(item.month / 3);
    return [
      [`Q${quarter}`, L("所在季度", "Quarter")],
      [
        history
          .filter((g) => Math.ceil(g.month / 3) === quarter)
          .reduce((sum, g) => sum + g.count, 0),
        L(`季度记录 · ${basis}`, `Quarter total · ${basis}`),
      ],
      selectedMonth,
    ];
  }
  if (style === "bubbles")
    return [
      topics,
      topicSize,
      [
        Math.round((topicSize[0] / s.count) * 100) + "%",
        L("主题占比", "Topic share"),
      ],
    ];
  if (style === "type")
    return [
      [Array.from(item.title || "").length, L("标题摘录字数", "Title length")],
      topicSize,
      count,
    ];
  if (style === "dome")
    return [
      [state.triptych?.length || 1, L("入展作品", "On display")],
      [
        Object.values(photos).filter((p) => p.src).length,
        L("入册封面", "Covers"),
      ],
      count,
    ];
  if (style === "galaxy") return [mode, topicSize, count];
  if (style === "vinyl")
    return [
      [data.groups[0].count, L("A 面主题", "Side A")],
      [
        data.groups.length > 1 ? data.groups.at(-1).count : "—",
        L("B 面主题", "Side B"),
      ],
      count,
    ];
  return known.slice(0, 3);
}
