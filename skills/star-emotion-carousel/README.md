# Star Emotion Carousel

A Codex Skill for turning finished Chinese astrology or relationship copy into publish-ready Xiaohongshu image carousels.

It handles:

- 2–6 page editorial planning;
- one measurable focus statement per page, with a shorter kicker and supporting body;
- six built-in visual styles;
- optional text-free editorial backgrounds with a fixed upper-left reading zone;
- deterministic Chinese typography with Pillow;
- automatic or manual page breaks;
- overflow and content validation;
- title, caption, hashtags, alt text, and upload checklist;
- a publishing package with ordered PNG images.

This is not a prompt-only image workflow. The renderer enforces the information
hierarchy and measures the installed fonts before placing every Chinese line.
An image model can supply one atmospheric, text-free subject per page; it never
owns the title, focus statement, body copy, or layout.

## Published

- SkillHub: [星座情感图文工坊](https://skillhub.cn/skills/indiv-rv/star-emotion-carousel)
- Version: `1.1.1`

## Preview

### Six built-in styles

![Six visual styles](docs/style-gallery.png)

### Focus-led four-page version with text-free backgrounds

![Four-page focus-led preview](docs/blush-focus-preview.png)

![A full-size content page](docs/focus-page-preview.png)

## Built-in Styles

| Style | Best for | Canvas |
|---|---|---|
| `blush-manuscript` | Relationship essays and long-form emotional copy | 1080 × 1800 |
| `nocturne` | Astrology analysis and night-thought content | 1080 × 1440 |
| `sage-letter` | Healing, self-growth, and gentle boundaries | 1080 × 1440 |
| `cobalt-grid` | Rankings, lists, and direct opinions | 1080 × 1440 |
| `ink-noir` | Mature, clear-eyed relationship analysis | 1080 × 1440 |
| `photo-veil` | A supplied ambient photo or text-free background | 1080 × 1440 |

`photo-veil` is a full-bleed photo treatment. The other presets can also use
`visual_mode: "editorial-background"` with one still-life background per page;
the renderer adds a stronger upper-left wash so the generated subject cannot
compete with the Chinese reading hierarchy.

## 演示

![水瓶座四月运势四页 nocturne 图文联系表](docs/demo-star-emotion-carousel.jpg)

*实际产物：把虚构「水瓶座四月运势」排成 4 页 nocturne 风格轮播；中文由代码排版，本图为四页联系表。*

[查看运行记录](docs/demo-star-emotion-carousel.md)

## 怎么用

### 能干什么

- 把写好的中文星座或情感文案，排版成可直接发布的小红书多风格图文轮播
- 内置六种视觉风格与确定性中文排版，自动分页
- 生成发布素材包（图片 + 发布文案），支持无字背景的重点四页版

### 怎么用

1. **安装**：把 star-emotion-carousel 目录放进 Agent 的 skills 目录（如 `~/.codex/skills/`）；运行缺 Pillow 时执行 `python -m pip install Pillow`。
2. **给文案**：一篇已经写好的中文正文。
3. **说清风格**：从六种内置风格里选一个，或让 Agent 按内容推荐。
4. **收成果**：排好的轮播图与发布文案。

### 这样对 AI 说

> 使用 $star-emotion-carousel，把这篇正文做成三页小红书图文，用「白桃式淡粉手稿」风格，最后给我发布文案和图片。

> 使用 $star-emotion-carousel，这篇内容偏清醒分析，选「墨黑清醒」。

## Scripts

List styles:

```powershell
python scripts/render_carousel.py --list-styles
```

Render the bundled example:

```powershell
python scripts/render_carousel.py `
  --input examples/sample_content.json `
  --out rendered
```

Render a style gallery:

```powershell
python scripts/render_carousel.py `
  --input examples/sample_content.json `
  --out style-gallery.png `
  --gallery
```

Render with one background per page:

```powershell
python scripts/render_carousel.py `
  --input examples/sample_content.json `
  --out rendered `
  --background-dir backgrounds
```

Validate and build a publishing package:

```powershell
python scripts/validate_carousel.py `
  --input examples/sample_content.json `
  --images rendered `
  --backgrounds backgrounds `
  --strict
```

Strict validation checks the focus hierarchy, text-safe visual briefs, and
the one-background-per-page contract in addition to image dimensions.

```powershell
python scripts/package_publish.py `
  --input examples/sample_content.json `
  --images rendered `
  --out 发布包
```

## Content Boundaries

- Astrology is treated as culture, entertainment, and self-observation, not diagnosis or fate.
- Qualified language such as `更容易`, `常常`, and `在某种关系里` is preferred over absolute claims.
- Research, expert endorsements, statistics, or platform limits must not be invented.
- Real private conversations, names, faces, or account data must not be placed into images.

## License

MIT


其他技能见 [Agent Skills 合集](https://github.com/zhaokangwei095/skills)。
