const $ = (selector) => document.querySelector(selector);
const data = JSON.parse($("#data").textContent);
const en = data.language === "en";
const L = (zh, english) => (en ? english : zh);
const pad = (value) => String(value).padStart(2, "0");
const experience = createExperience(data, L, add, inspect);
const { pages } = experience;
const shots = Object.keys(data.photos).map(Number);
const pictures = {};
const stats = data.stats;
const making = isCreatorReport(data);
const measures = reportMetrics(data, L);
const main = $("main"),
  modal = $("dialog");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let current = 0,
  paused = reduced.matches || location.search.includes("preview"),
  ready = false;
const date = `${data.year}.01.01 — ${data.end.replaceAll("-", ".")}`;
function add(parent, tagName, cls, content) {
  const node = document.createElement(tagName);
  if (cls) node.className = cls;
  if (content != null) node.textContent = content;
  parent.append(node);
  return node;
}
function inspect(n) {
  const item = data.photos[n];
  $("#author").textContent = item.author
    ? "@" + item.author
    : L("作品", "Post");
  const img = $("dialog img");
  img.hidden = !pictures[n];
  if (!img.hidden) img.src = item.src;
  else img.removeAttribute("src");
  $("dialog p").textContent = item.title || L("作品未提供标题", "Untitled");
  $("dialog small").textContent = postFacts(item, data, L);
  modal.showModal();
  sync();
}
function overview(parent) {
  const summary = add(parent, "div", "numbers");
  for (const [value, title] of measures) {
    const cell = add(summary, "p");
    add(cell, "b", "", value);
    add(cell, "span", "", title);
  }
  const top = Math.max(...data.groups.map((g) => g.count));
  const groups = add(parent, "div", "groups");
  for (const { name, count } of data.groups) {
    const row = add(groups, "div", "row");
    add(row, "span", "", name);
    add(row, "i").style.width = (count / top) * 100 + "%";
    add(row, "b", "", count);
  }
  const likes =
    making || stats.known === stats.count
      ? ""
      : L(
          `其中 ${stats.known} 条有点赞状态。`,
          ` Like status available for ${stats.known}.`,
        );
  add(
    parent,
    "p",
    "stamp",
    L(
      `按 ${stats.count} 条可读作品归类，每条归入一个主题。`,
      `One theme per readable post (${stats.count}).`,
    ) + likes,
  );
  for (const note of coverageNotes(data, L)) add(parent, "p", "stamp", note);
}
function thumbnails(parent, photos) {
  const strip = add(parent, "div", "items");
  strip.dataset.count = photos.length;
  strip.style.setProperty("--num", photos.length);
  for (const { n, caption } of photos) {
    const item = data.photos[n],
      button = add(strip, "button", "shot");
    if (pictures[n]) {
      const img = add(button, "img");
      img.alt = "";
      img.src = item.src;
    } else
      add(
        button,
        "div",
        "miss",
        (item.title || item.author || caption).slice(0, 17),
      );
    add(button, "span", "", caption);
    button.onclick = () => inspect(n);
  }
}
function buildPage(entry, i) {
  const section = add(
    main,
    "section",
    "sheet " +
      (i === 0
        ? "cover"
        : entry === data.overview
          ? "summary"
          : entry === data.closing
            ? "last"
            : "story"),
  );
  section.hidden = i !== current;
  const jump = add($(".steps"), "button", "", pad(i + 1));
  jump.ariaLabel = entry.title;
  jump.title = entry.title;
  jump.onclick = () => turn(i);
  if (experience.mount(section, entry, i)) return null;
  const frame = add(section, "div", "picture");
  const canvas = add(frame, "canvas");
  canvas.width = 1080;
  canvas.height = 1600;
  canvas.setAttribute("aria-hidden", "true");
  wireArtwork(canvas, i);
  const copy = add(section, "div", "text");
  const folio = add(copy, "div", "folio");
  add(folio, "span", "", experience.chapter(entry) || sectionName(i));
  add(folio, "span", "", `${pad(i + 1)} / ${pad(pages.length)}`);
  add(copy, i === 0 ? "h1" : "h2", "", entry.title);
  add(copy, "p", "note", entry.note);
  if (entry === data.overview) overview(copy);
  else {
    thumbnails(copy, entry.photos);
    const stamp = add(copy, "div", "stamp");
    add(stamp, "span", "", date);
    add(stamp, "span", "hint", L("点图查看出处", "Tap for source"));
  }
  return canvas;
}
function details(i) {
  const entry = pages[i],
    cover = i === 0,
    summary = entry === data.overview,
    last = entry.role === "quote" || entry.title === data.closing.title;
  const keys = entry.photos?.map((photo) => photo.n) || shots;
  const [value, unit] = cover
    ? measures[0]
    : summary
      ? measures[1]
      : last && stats.known
        ? measures[3]
        : [keys.length, L("本页选作", "Featured")];
  return {
    entry,
    keys,
    cover,
    summary,
    last,
    value,
    unit,
    i,
    title: entry.title.replaceAll("\n", ""),
  };
}
const sheets = pages.map((_, i) => details(i)),
  canvases = [];
function paint(i, t) {
  const canvas = canvases[i];
  if (!canvas) return;
  c = canvas.getContext("2d", { alpha: false });
  c.save();
  c.scale(2, 2);
  draw(sheets[i], t);
  c.restore();
}
let elapsed = 0,
  lastTime = 0,
  request = 0,
  swapMetric = false;
let rotation = 0;
function wireArtwork(canvas, i) {
  const theme = data.style;
  const spin = ["galaxy", "dome", "film"].includes(theme);
  const toggle = theme === "bubbles" && (sheets[i].cover || sheets[i].summary);
  const replay = theme === "receipt" || (theme === "bubbles" && !toggle);
  const nextTime = { liquid: 3, vinyl: 4, type: 2.8, tides: 4 };
  const interval = nextTime[theme];
  const single =
    interval &&
    (sheets[i].keys.length === 1 ||
      (theme === "tides" && (sheets[i].cover || sheets[i].summary)) ||
      (theme === "liquid" && i === 0));
  const parent = canvas.parentElement;
  parent.classList.add("interactive");
  const action = add(parent, "button", "action");
  function caption() {
    if (toggle) return L("占比 / 条数", "Share / Count");
    if (spin) return L("拖动探索 · 点击旋转", "Drag or turn");
    if (replay || single) return L("重播", "Replay");
    return theme === "vinyl"
      ? L("换一张唱片", "Change record")
      : L("切换画面", "Next frame");
  }
  action.textContent = caption();
  function activate() {
    if (toggle) swapMetric = !swapMetric;
    else if (spin) {
      rotation += 1.7;
    } else if (single || replay) {
      elapsed = 0;
      paused = false;
      sync();
    } else elapsed = (Math.floor(elapsed / interval) + 1) * interval + 0.05;
    action.textContent = caption();
    paint(i, elapsed);
  }
  action.onclick = activate;
  if (!spin) {
    canvas.onclick = activate;
    return;
  }
  parent.classList.add("spin");
  let start;
  canvas.onpointerdown = (e) => {
    start = { x: e.clientX, at: rotation };
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (!start) return;
    rotation = start.at + (e.clientX - start.x) / 38;
    paint(i, elapsed);
  };
  canvas.onpointerup = (e) => {
    if (start && Math.abs(e.clientX - start.x) < 8) activate();
    start = null;
  };
  canvas.onpointercancel = () => {
    start = null;
  };
}

function frame(now) {
  const delta = (now - lastTime) / 1000;
  if (delta >= 0.033) {
    elapsed += Math.min(delta, 0.09);
    lastTime = now;
    paint(current, elapsed);
  }
  request = requestAnimationFrame(frame);
}
function sync() {
  cancelAnimationFrame(request);
  document.body.classList.toggle("paused", paused);
  $("#pause").textContent = paused
    ? L("播放动效", "Play")
    : L("暂停动效", "Pause");
  $("#pause").hidden = !canvases[current];
  if (!ready || !canvases[current] || document.hidden || modal.open || paused)
    return;
  lastTime = performance.now();
  request = requestAnimationFrame(frame);
}
function turn(i) {
  if (!ready || i < 0 || i >= pages.length) return;
  main.children[current].hidden = true;
  current = i;
  main.children[i].hidden = false;
  [...$(".steps").children].forEach((button, j) => {
    if (i === j) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  $(".counter").textContent = `${pad(i + 1)} / ${pad(pages.length)}`;
  $("#back").disabled = i === 0;
  $("#next").textContent =
    i === pages.length - 1 ? L("回到封面", "Cover") : L("下一页 →", "Next →");
  rotation = 0;
  swapMetric = false;
  elapsed = paused ? 3.5 : 0;
  paint(current, elapsed);
  sync();
  if (location.hash !== `#${i + 1}`)
    try {
      history.replaceState(null, "", `#${i + 1}`);
    } catch {}
  window.scrollTo(0, 0);
}
document.documentElement.lang = en ? "en" : "zh-CN";
document.title = $("header strong").textContent = reportHeader(data, L);
$("#back").textContent = L("← 上一页", "← Back");
$("#back").onclick = () => turn(current - 1);
$("#next").onclick = () => turn((current + 1) % pages.length);
$("#pause").onclick = () => {
  paused = !paused;
  if (paused && elapsed < 2.1) {
    elapsed = 3.5;
    paint(current, elapsed);
  }
  sync();
};
$("dialog button").ariaLabel = L("关闭", "Close");
modal.onclose = sync;
document.addEventListener("visibilitychange", sync);
document.addEventListener("keydown", (event) => {
  if (
    event.target.closest("form,input,textarea,select") ||
    modal.open ||
    event.altKey ||
    event.metaKey ||
    event.ctrlKey
  )
    return;
  if (event.key === "ArrowRight") turn(current + 1);
  if (event.key === "ArrowLeft") turn(current - 1);
});
let touch;
main.addEventListener(
  "touchstart",
  (e) => {
    touch =
      !e.target.closest(".spin,form,.edition") && e.touches.length === 1
        ? e.touches[0]
        : null;
  },
  { passive: true },
);
main.addEventListener(
  "touchend",
  (e) => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.clientX,
      dy = e.changedTouches[0].clientY - touch.clientY;
    if (abs(dx) > 60 && abs(dx) > 2 * abs(dy))
      turn(current + (dx < 0 ? 1 : -1));
    touch = null;
  },
  { passive: true },
);
async function start() {
  await Promise.all([
    document.fonts.load("40px Poster"),
    document.fonts.load("40px Wide"),
    ...shots.map(async (n) => {
      const item = data.photos[n];
      if (!item.src) return;
      const img = new Image();
      img.src = item.src;
      try {
        await img.decode();
        pictures[n] = img;
      } catch {
        /* Use the caption card if the image is damaged. */
      }
    }),
  ]);
  pages.forEach((entry, i) => canvases.push(buildPage(entry, i)));
  await window.cardReady;
  ready = true;
  const initial = Number(location.hash.slice(1));
  turn(
    Number.isInteger(initial) && initial >= 1 && initial <= pages.length
      ? initial - 1
      : 0,
  );
}
window.reportReady = start();
