# 抖音创作与收藏年报 · Douyin Journal

把你在抖音**收藏过的作品**或**自己发过的作品**做成一本能在浏览器里翻阅的互动年报。选一款风格，打开生成的 HTML，翻到第二页就能开始玩。最后还可以挑封面、写留言，保存一张 1080 × 1440 的 PNG 纪念卡。

| 收藏版 · 这一年，我为什么按下收藏？ | 创作者版 · 这一年，我拍出了什么？ |
| --- | --- |
| [![收藏手账，可以为照片写便签](references/previews/journal.jpg)](references/styles.jpg) | [![创作者年度小票，可以按互动指标查看作品](references/creator/previews/receipt.jpg)](references/creator/styles.jpg) |
| 翻看熟悉的作者和作品，给想留到明年的那一条贴张便签。 | 看自己的发布节奏，找出最能引发讨论、最常被收藏的作品。 |

[收藏版十款预览](references/styles.jpg) · [创作者版十款预览](references/creator/styles.jpg) · [免登录试跑](#免登录试跑) · [用自己的数据生成](#用自己的数据生成)

## 演示

![抖音创作者年报液态时钟实际页面截图](docs/demo-douyin-journal.jpg)

*实际产物截图：用 Skill 内置的虚构摄影账号数据生成的「液态时钟」创作者年报，可点选月份查看当月作品。*

[查看运行记录](docs/demo-douyin-journal.md)

## 怎么用

### 能干什么

- 收藏版：翻看熟悉的作者和作品，找出常被收藏的题材，生成十种风格的互动年报
- 创作者版：看自己的发布节奏，找出最能引发讨论、最常被收藏的作品
- 每款都是单文件离线 HTML：翻页、答题、编辑留言，末尾可保存 1080 × 1440 PNG 纪念卡

### 怎么用

1. **安装**：把 douyin-journal 目录交给支持 Skill 的 Agent，让它读取 [SKILL.md](SKILL.md)。
2. **给数据**：用已登录的 `douyin-open-cli` 直接查询，或提供本地导出的收藏 / 投稿记录。
3. **选风格**：编号 01–10 或风格名；拿不定主意就先看十款预览图。
4. **收成果**：打开生成的 HTML 翻阅，末尾挑封面、写留言、保存纪念卡。

### 这样对 AI 说

```text
请从 https://github.com/zhaokangwei095/douyin-journal 安装 douyin-journal，
读取 SKILL.md，用内置的摄影博主样例生成十款创作者年报。
在浏览器里打开选款页，把 index.html 的本地链接发给我。
```

安装后，试试下面三种提问。

> 用 $douyin-journal 做一份我今年的抖音收藏年报。选 06 博主星系，帮我看看哪些作者出现过不止一次。

> 用 $douyin-journal 复盘我今年发布的作品。选 08 年度小票，看看获赞最多和被收藏最多的是不是同一条。

> 用 $douyin-journal 帮我做一份年度作品展。选 10 记忆穹顶，最后让我自己挑三张封面。

## 免登录试跑

准备 **Python 3.9 或更高版本**。内置的两组虚构样例已配好数据、文案和图片。先从仓库根目录进入 Skill 目录。

```sh
cd douyin-journal
```

如果你已经在包含 `SKILL.md` 的目录中，可以直接运行下面的命令。想体验封面取色，可先运行 `python -m pip install Pillow`。

**先看一份收藏手账**，使用 21 条示例收藏。运行后双击 `demo/favorites.html`。

```sh
python -B scripts/build.py references/example/snapshot.json references/example/story.json demo/favorites.html --style 04
```

**再看十款创作者年报**，使用虚构摄影账号「迟屿摄影」的 15 条投稿。运行后打开 `demo/creator/index.html`，点击任意预览进入完整报告。

```sh
python -B scripts/build.py references/creator/snapshot.json references/creator/story.json demo/creator/index.html --mode creator --style all
```

单款网页内嵌图片、样式和脚本，复制一个 `.html` 文件就能离线打开。分享十款合集时，请把 `index.html` 和同目录的十个网页一起带上。

## 十种风格怎么选

同一批作品可以从十个角度回看。比如，想知道自己哪段时间拍得最勤，选 **02 液态时钟**。想把最喜欢的作品排成一场小展览，选 **10 记忆穹顶**。

| 编号与风格 | 看收藏 | 看创作 | 第二页怎么玩 |
| --- | --- | --- | --- |
| [01 时光胶卷](references/creator/previews/film.jpg) | 最早和最晚有详情的月份 | 首末两次投稿隔了多久 | 拖动胶片，选一帧做封面 |
| [02 液态时钟](references/creator/previews/liquid.jpg) | 哪个月收藏最多 | 发布高峰与最长间隔 | 拨动表盘，按月回看 |
| [03 兴趣气泡](references/previews/bubbles.jpg) | 不同兴趣各占多少 | 哪类选题被收藏得更多 | 任选两个主题，看看它们的组合 |
| [04 关注手账](references/previews/journal.jpg) | 生活片段和想留下的话 | 作品背后的拍摄手记 | 在照片上贴一张便签 |
| [05 午夜唱片](references/previews/vinyl.jpg) | 常见偏好和小众兴趣 | 投稿最多与最少的系列 | 翻到唱片 B 面，选一首主打 |
| [06 博主星系](references/previews/galaxy.jpg) | 反复收藏过哪些作者 | 系列作品与评论高峰 | 点亮星点，查看关联作品 |
| [07 字浪冲击](references/creator/previews/type.jpg) | 收藏过的标题摘录 | 哪个标题被分享得最多 | 挑一句话，试三种排版 |
| [08 年度小票](references/creator/previews/receipt.jpg) | 热门作品与冷门发现 | 不同互动指标下的代表作 | 切换指标，点开小票明细 |
| [09 山海回声](references/creator/previews/tides.jpg) | 一年四季的收藏变化 | 各季度投稿量 | 切换季度，查看每月作品 |
| [10 记忆穹顶](references/creator/previews/dome.jpg) | 私人放映厅 | 年度作品展 | 挑选 1–3 张封面，拼成纪念卡 |

可直接指定编号、中文名或英文代号。章节随风格和可用数据变化，具体规则见[风格指南](references/styles.md)。

## 用自己的数据生成

### 方式一 · 让 Agent 连接本人账号

按[抖音开放 CLI 安装指南](https://lf-aihub.douyinpic.com/obj/developer/douyin-open-cli/douyin-open-cli-installation-guide.md)安装 `douyin-open-cli`，在自己的设备上运行 `douyin-open-cli auth login`，用抖音扫码确认。已有有效授权时可以直接让 Agent 开始。如果希望自动下载作品封面并生成色谱，请安装 Pillow。

告诉 Agent **要回顾哪一年、看收藏还是看投稿、喜欢哪一款**。想同时看两种报告时，分别生成，收藏按收藏时间归入年份，投稿按发布时间归入年份，均采用 UTC+8。

### 方式二 · 用已有记录

把本人导出的记录交给 Agent，说明时间范围和报告类型。Agent 会整理数据、划分主题、编写章节，再用脚本生成网页。可以参考[收藏数据样例](references/example/snapshot.json)、[创作数据样例](references/creator/snapshot.json)和[创作者字段说明](references/creator.md)。

<details>
<summary>手动运行采集和生成脚本</summary>

以下示例在 Skill 目录执行，年份可替换。每次采集请指定一个新的空目录。收藏模式加 `--monthly` 会按月查询，并与全年记录核对。

```sh
python -B scripts/collect.py --mode favorites --year 2026 --monthly --dir local/favorites-2026
python -B scripts/collect.py --mode creator --year 2026 --dir local/creator-2026
```

采集生成 `snapshot.json` 和可用的 `covers/` 图片。接下来请 Agent 读取这份快照，按 [SKILL.md](SKILL.md) 编写对应目录下的 `story.json`。可以参考[收藏文案结构](references/example/story.json)和[创作文案结构](references/creator/story.json)。每个可读作品的编号 `n` 都要在 `groups[].ids` 中恰好出现一次。

写好文案后，运行对应模式的生成命令。

```sh
python -B scripts/build.py local/favorites-2026/snapshot.json local/favorites-2026/story.json local/favorites-2026/report.html --mode favorites --style 06
python -B scripts/build.py local/creator-2026/snapshot.json local/creator-2026/story.json local/creator-2026/report.html --mode creator --style 08
```

</details>

## 维护与回归测试

在 Skill 目录运行 `python -B -m unittest discover -s tests -v`。CLI 测试使用模拟响应；生成测试使用随附的虚构快照，不需要登录。

## 阅读和分享

- **浏览**　电脑用左右方向键或页码翻页，手机在正文区域左右轻扫。点击作品缩略图可以查看作者、标题和可用的互动数据。
- **数据范围**　概览列出查询区间、去重记录数、可读条数，以及日期和指标覆盖。月度统计会区分已核对的 ID 和可读样本。收藏版无法据此推算观看量、观看时长或关注关系；创作者版播放和互动是查询时的作品累计值，不是当年新增量。缺少日期或指标时，报告会调整章节。
- **分享**　完整 HTML 包含作品封面、标题和作者等信息。只想晒一张图时，在末页选择要展示的内容，点击「保存纪念卡 PNG」。封面和留言的修改只在当前页面会话中保留，关闭前记得保存图片。


其他技能见 [Agent Skills 合集](https://github.com/zhaokangwei095/skills)。
