const TAU = Math.PI * 2;
const { sin, cos, PI, sqrt, abs, max, min, pow } = Math;
const ink = "#141316",
  white = "#fff",
  paper = "#fff8dc";
const clamp = (x) => max(0, min(1, x));
const ease = (x) => 1 - pow(1 - clamp(x), 4);
const enter = (t, start = 0, duration = 1) => ease((t - start) / duration);
const count = (v, t, start = 0, duration = 1.65) =>
  Math.round(v * enter(t, start, duration)).toLocaleString("en-US");
const mix = (x, y, k) => x + (y - x) * k;
function seed(i) {
  const a = sin(i * 129.56 + 1.2) * 43758.5453;
  return a - Math.floor(a);
}
function surface(w, h) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  return el;
}
const cache = new Map();
function texture(key, w, h, draw) {
  if (!cache.has(key)) {
    const sheet = surface(w, h);
    const prev = c;
    c = sheet.getContext("2d");
    draw();
    c = prev;
    cache.set(key, sheet);
  }
  return cache.get(key);
}
let c;
function layer(x, y, angle, scale, draw, alpha = 1) {
  if (alpha <= 0 || scale === 0) return;
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  c.globalAlpha *= clamp(alpha);
  draw();
  c.restore();
}
function rect(x, y, w, h, color, r = 0) {
  c.fillStyle = color;
  if (!r) {
    c.fillRect(x, y, w, h);
    return;
  }
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
function circle(x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
}
function ring(x, y, r, color, width = 1, start = 0, end = TAU) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.arc(x, y, r, start, end);
  c.stroke();
}
function line(x, y, a, b, color, width = 1) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(a, b);
  c.stroke();
}
const sans = '"Microsoft YaHei", "PingFang SC", sans-serif',
  serif = 'Georgia,"STKaiti","KaiTi",serif',
  mono = '"Courier New",monospace';
function text(
  str,
  x,
  y,
  size,
  color = white,
  font = sans,
  weight = 700,
  align = "center",
  fit = 520,
  spacing = 0,
) {
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillStyle = color;
  c.font = `${weight} ${size}px ${font}, ${sans}`;
  c.letterSpacing = spacing + "px";
  c.fillText(str, x, y, fit);
  c.letterSpacing = "0px";
}
function tag(str, x, y, color = white, size = 15, align = "center", fit = 500) {
  text(str, x, y, size, color, mono, 700, align, fit, 1.1);
}
function gradient(g, colors) {
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}
const linear = (x, y, a, b, ...colors) =>
  gradient(c.createLinearGradient(x, y, a, b), colors);
const glow = (x, y, r, ...colors) =>
  gradient(c.createRadialGradient(x, y, 0, x, y, r), colors);
function photo(name, x, y, w, h, z = 1) {
  const img = pictures[name];
  if (!img) {
    rect(x, y, w, h, "#dbd9c0");
    text(
      (data.photos[name]?.title || "✦").slice(0, 9),
      x + w / 2,
      y + h / 2,
      22,
      ink,
      serif,
      700,
      "center",
      w * 0.92,
    );
    return;
  }
  const scale = max(w / img.width, h / img.height) * z;
  const sw = w / scale,
    sh = h / scale;
  c.drawImage(
    img,
    (img.width - sw) / 2,
    (img.height - sh) / 2,
    sw,
    sh,
    x,
    y,
    w,
    h,
  );
}
function avatar(name, x, y, r, z = 1) {
  c.save();
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.clip();
  photo(name, x - r, y - r, 2 * r, 2 * r, z);
  c.restore();
}
function sparkle(x, y, r, color, rot = 0) {
  layer(x, y, rot, r, () => {
    c.beginPath();
    c.moveTo(1, 0);
    for (let i = 0; i < 4; i++) {
      c.quadraticCurveTo(0.09, 0.09, 0, 1);
      c.rotate(PI / 2);
    }
    c.fillStyle = color;
    c.fill();
  });
}
function grain(strength = 0.08) {
  const noise = texture("noise", 540, 960, () => {
    const pixels = c.createImageData(540, 960);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const b = seed(i) * 255;
      pixels.data.set([b, b, b, 255], i);
    }
    c.putImageData(pixels, 0, 0);
  });
  c.save();
  c.globalAlpha *= strength;
  c.globalCompositeOperation = "overlay";
  c.drawImage(noise, 0, 0);
  c.restore();
}
function shadow(color, blur, y = 0) {
  const s = c.getTransform();
  const factor = Math.hypot(s.a, s.b);
  c.shadowColor = color;
  c.shadowBlur = blur * factor;
  c.shadowOffsetY = y * factor;
}
