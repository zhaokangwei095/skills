# star-emotion-carousel · 水瓶座四月运势实跑记录

## 结论

- 4 页中文成图已完成，使用内置 `nocturne`（夜航星图）风格，1080×1440 PNG，均 <2MB。
- 中文标题、focus、kicker、正文全部由 skill 的 Pillow renderer 排版，**不是图片模型写中文**。
- 主代表图：`/tmp/skill-runs/visual/star-emotion-carousel/representative.jpg`（1200×1200 四页联系表，147KB）。
- 最终发布包：`aquarius-april/发布包-最终/`。

## 读取的 skill 文件

- `SKILL.md`
- `references/style-presets.md`
- `references/content-planning.md`（随 SKILL 工作流读取）
- `examples/sample_content.json`
- `scripts/render_carousel.py`、`scripts/validate_carousel.py`、`scripts/package_publish.py`

## 实际命令 / 步骤

1. 写 finished copy 与 4 页 content plan：`aquarius-april/content.json`。
2. 源仓库渲染脚本硬编码 Windows 字体路径（`C:\Windows\Fonts\NotoSerifSC-VF.ttf` / `NotoSansSC-VF.ttf`）。**未修改源仓库**；复制三个脚本到 `/tmp/skill-runs/visual/star-emotion-carousel/scripts/`，仅把副本的两行字体路径补丁为 macOS 的 `Songti.ttc` / `Hiragino Sans GB.ttc`。
3. 列出内置风格并渲染：
   ```bash
   python3 scripts/render_carousel.py --list-styles
   python3 scripts/render_carousel.py \
     --input aquarius-april/content.json \
     --out aquarius-april/rendered-nobg
   ```
   实际输出：`01.png`–`04.png`，1080×1440。
4. 目视检查 4 页：无缺字、无行首标点、每页一个 focus、标题在手机尺寸可读。
5. 原计划为 `editorial-background`，4 张无字背景图的 Magpie 默认号池请求均在 5 分钟后返回 `GPT号池 didn't answer in 5m0s`，未获得背景图。**没有把无背景版本冒充带背景版本**：另存 `content-final.json`，将 `visual_mode` 明确改为 `typographic`，最终交付为 nocturne 内置纸面版式。
6. 严格校验与发布包：
   ```bash
   python3 scripts/validate_carousel.py \
     --input aquarius-april/content-final.json \
     --images aquarius-april/rendered-nobg --strict
   # [OK] Style=nocturne; title_lines=3; paragraphs=8；exit=0

   python3 scripts/package_publish.py \
     --input aquarius-april/content-final.json \
     --images aquarius-april/rendered-nobg \
     --out aquarius-april/发布包-最终
   # images=4 size=1080 × 1440 style=nocturne；exit=0
   ```
7. Pillow 合成 1200×1200 四页联系表：`representative.jpg`。

## 实际生成产物 vs 中间产物

- **实际成图**：`aquarius-april/rendered-nobg/01.png`–`04.png`（renderer 输出）。
- **实际发布包**：`aquarius-april/发布包-最终/`（脚本输出）。
- **联系表**：`representative.jpg`（Pillow 合成，不是 AI 生图）。
- **未生成的中间产物**：`aquarius-april/backgrounds/` 为空（4 次号池超时，无图片），未冒充。

## 限制

- 最终是 `typographic` 预设纸面版，不是 `editorial-background` 照片背景版。
- 字体是 macOS Songti / Hiragino Sans GB 的近似替代，不是技能示例中的 Noto Serif/Sans SC 可变字体。
- 星座文案为文化娱乐与自我观察，不作为诊断或命运结论。
- 未访问真实账号、未发布。

## 主 README 中文caption（ factual ）

> 星座情感图文工坊：把「水瓶座四月运势」成品中文文案拆成 4 页 nocturne 内置风格图文，中文层级与排版由代码渲染，并生成通过严格校验的发布包。
