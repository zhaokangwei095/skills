# interactive-teaching-game · 互动教学游戏

把文学文本制作成可离线运行的互动教学游戏 HTML。

适合古诗文、散文和童话等教学素材。生成的 HTML 可以直接用浏览器打开。

## 演示

![桃花源记互动教学游戏第一关截图](docs/demo-interactive-teaching-game.jpg)

*实际产物截图：用《桃花源记》生成的 7 场景离线闯关游戏，图为第一关；配图为程序化水墨示意，不是 AI 绘画。*

[查看运行记录](docs/demo-interactive-teaching-game.md)

## 怎么用

### 能干什么

- 把古诗文、散文、童话等文学文本做成单文件、离线可玩的互动教学游戏
- 支持剧情分支选择、阅读理解、情节排序等课堂玩法
- 附带模板与构建脚本，生成的 HTML 双击即玩，无需联网

### 怎么用

1. **安装**：把本文件夹放进 Agent 的 skills 目录（如 `~/.claude/skills/`），或交给支持 Agent Skills 的工具，让它按 [SKILL.md](SKILL.md) 执行。
2. **给课文**：提供课文文本或标题，并说明年级和教学重点。
3. **收成果**：得到 `output_game.html`，浏览器直接打开即玩。

### 这样对 AI 说

> 用 interactive-teaching-game 把《桃花源记》做成一个可离线打开的互动教学游戏，重点练情节顺序和词句理解。

## 目录

- `SKILL.md` — Skill 本体（游戏设计与工作流程）
- `assets/template.html` — 单文件游戏模板
- `scripts/build_game.py` — 游戏构建脚本（仅在缺 Pillow 时安装）
- `test-fixture/` — 示例配置与输出

其他技能见 [Agent Skills 合集](https://github.com/zhaokangwei095/skills)。
