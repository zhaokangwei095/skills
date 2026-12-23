# interactive-teaching-game 运行记录

## 输入

- Skill 源码：`/tmp/skill-showcase/skills/interactive-teaching-game/`
- 演示课文：《桃花源记》
- 课型：阅读理解闯关（任务描述为 third-year / reading comprehension）
- 全部产物仅写入：`/tmp/skill-runs/teaching/interactive-teaching-game/`

## 设计与配置

- 设计了 7 个连续场景：沿溪迷路 → 发现桃花林 → 舍船入洞 → 豁然开朗 → 村人款待 → 自述避秦 → 辞别做标记。
- 每场 3 个选项，唯一正确项；错误项回到当前场景；末场正确项 `next_scene_id: null`。
- 配置：`user-data/game_config.json`
- 知识点 3 条、讨论题 2 条。

## 插图说明（重要限制）

- 首先尝试 Magpie 的 `gptfree-pool/gpt-image-2.6-flare`，全部请求约 5 分钟后返回 `GPT号池 didn't answer in 5m0s`，未产出文件。
- 随后尝试 `codex/gpt-image-2`，返回网络连接超时，未产出文件。
- `workbuddy/hunyuan-image-alpha` 成功产出 `cover.png` 与 `scene1.png` 至 `scene4.png`（7 个场景中的 5 个文件），但其余场景仍在生成。
- 为保证本次演示可完成，使用 Pillow 按场景程序化绘制了统一水墨风的 `cover.jpg`、`scene1.jpg` … `scene7.jpg` 作为可运行插图。它们是程序化示意图，不是 AI 绘画，也不是《桃花源记》原文插图。
- 成功生成的 PNG 原文件全部保留在 `user-data/images/` 作为中间产物；构建器优先使用 `.jpg`。

## 精确构建命令

```bash
python3 /tmp/skill-runs/teaching/interactive-teaching-game/make_images.py

python3 /tmp/skill-showcase/skills/interactive-teaching-game/scripts/build_game.py \
  /tmp/skill-runs/teaching/interactive-teaching-game/user-data/game_config.json \
  /tmp/skill-showcase/skills/interactive-teaching-game/assets/template.html \
  /tmp/skill-runs/teaching/interactive-teaching-game/user-data/output_game.html
```

构建结果：`Built offline game: /private/tmp/skill-runs/teaching/interactive-teaching-game/user-data/output_game.html`，文件大小 0.69 MB。

## 浏览器验证与截图

使用 Orca 内置浏览器（`/Applications/Orca.app/Contents/Resources/bin/orca`）：

```bash
orca tab create --url 'file:///private/tmp/skill-runs/teaching/interactive-teaching-game/user-data/output_game.html' --json
# browserPageId: ccb6d853-884c-4997-becd-3f80ecf40120
orca viewport --page ccb6d853-884c-4997-becd-3f80ecf40120 --width 1440 --height 900 --json
orca wait --page ccb6d853-884c-4997-becd-3f80ecf40120 --load load --json
orca snapshot --page ccb6d853-884c-4997-becd-3f80ecf40120 --interactive --json
orca click --page ccb6d853-884c-4997-becd-3f80ecf40120 --element @e2 --json
orca screenshot --page ccb6d853-884c-4997-becd-3f80ecf40120
```

截图路径：`/tmp/skill-runs/teaching/interactive-teaching-game/screenshot-game.png`

- 截图尺寸：1440×900 PNG，约 70 KB（<2 MB）。
- 内容：实际生成的 `output_game.html` 第 1 个可玩场景，含场景描述与 3 个选项；不是手工 mockup。
- 验证：开始按钮可点击，进入场景 1/7；三个选项均渲染为可点击按钮。
- 浏览器页已在任务结束时关闭。

## 主要产物

- `/tmp/skill-runs/teaching/interactive-teaching-game/user-data/game_config.json`
- `/tmp/skill-runs/teaching/interactive-teaching-game/user-data/output_game.html`
- `/tmp/skill-runs/teaching/interactive-teaching-game/user-data/images/`
- `/tmp/skill-runs/teaching/interactive-teaching-game/screenshot-game.png`
- `/tmp/skill-runs/teaching/interactive-teaching-game/make_images.py`
- `/tmp/skill-runs/teaching/interactive-teaching-game/intermediate/`（Orca CLI 指南）

## 未做/限制

- 未做完整 7 场景自动通关、错误选项重试与窄屏可用性的人工回归（本次仅验证开始按钮与首场景渲染）。
- 未上传、未发布、未编辑源仓库或任何 README/git。
