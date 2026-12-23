# dark-kitchen-notes · 番茄牛腩实跑记录

## 结论

- 5 页完整图文已生成；最终 JPEG 均在 2MB 以下。
- 最强实际页面：`fanqie-niunao/03-saute-final.jpg`（番茄炒出汁 + 牛腩回锅，气泡文字逐字准确，食物与留白最均衡）。
- 主代表图：`/tmp/skill-runs/visual/dark-kitchen-notes/representative.jpg`（最强页）。
- 1200×1200 整组联系表：`/tmp/skill-runs/visual/dark-kitchen-notes/contact-sheet.jpg`。
- 全部底图为 **AI 生成示意**，不是真实烹饪实拍；菜谱为建议方案、未实做验证。

## 读取的 skill 文件

- `SKILL.md`
- `references/visual-style.md`
- `references/storyboard-prompts.md`
- `references/rendering.md`
- `references/copywriting.md`
- `examples/tomato-mushroom-noodles.json`
- `scripts/annotate.py`、`scripts/check_copy.py`

## 实际命令 / 步骤

1. 写分镜与提示词（5 页）：
   - `fanqie-niunao/storyboard.json`
   - `fanqie-niunao/prompts.md`

2. 先按 skill 规则尝试 integrated 模式生成第 03 页代表过程页；Magpie 默认 `gptfree-pool/gpt-image-2.6-flare` 两次均在 5 分钟后返回 `GPT号池 didn't answer in 5m0s`，未获得图片。按 skill 的失败回退规则改用 overlay：无字底图 + `scripts/annotate.py` 叠字。

3. 底图实际由 Magpie `workbuddy/hunyuan-image-alpha` 生成（`size=1024x1536`；工具不支持精确 3:4，使用最接近的 2:3，不拉伸）：
   - `out/01-cover-base.png`
   - `out/02-ingredients-base.png`
   - `out/03-saute-base.png`
   - `out/04-simmer-base.png`
   - `out/05-finish-detail-base.png`

4. 用 skill 自带脚本叠字（本机无细笔手写中文字体，使用 Hiragino Sans GB 近似，保证逐字准确但不宣称手写笔迹）：
   ```bash
   python3 /tmp/skill-showcase/skills/dark-kitchen-notes/scripts/annotate.py \
     --image out/03-saute-base.png --out 03-saute.png \
     --text "番茄先炒出汁|焯好的牛腩|回锅同炒" \
     --font "/System/Library/Fonts/Hiragino Sans GB.ttc" \
     --box 0.54 0.05 0.95 0.30 --font-size 56

   python3 /tmp/skill-showcase/skills/dark-kitchen-notes/scripts/annotate.py \
     --image out/04-simmer-base.png --out 04-simmer.png \
     --text "加开水|没过牛腩|小火炖到|筷子能扎透" \
     --font "/System/Library/Fonts/Hiragino Sans GB.ttc" \
     --box 0.50 0.04 0.97 0.34 --font-size 56

   python3 /tmp/skill-showcase/skills/dark-kitchen-notes/scripts/annotate.py \
     --image out/05-finish-detail-base.png --out 05-finish-detail.png \
     --text "收汁到汤浓|加盐和一点糖|汤浓就关火" \
     --font "/System/Library/Fonts/Hiragino Sans GB.ttc" \
     --box 0.54 0.05 0.95 0.30 --font-size 56
   ```
   第 04 页首次用原 3 行短句时报 `Text does not fit`，按 skill 规则扩大气泡并重断行为 4 行后通过。

5. 写双版本文案并跑 skill 自带校验：
   ```bash
   python3 /tmp/skill-showcase/skills/dark-kitchen-notes/scripts/check_copy.py \
     --input fanqie-niunao/copy.json
   ```
   实际结果：简洁版正文 **260 字**（180–260，通过）；长文版正文 **938 字**（900–1100，通过）。
   产物：`copy.json`、`文案-简洁版.md`、`文案-长文版.md`。

6. 转 JPEG 并裁掉 Hunyuan 右下角工具水印条（仅裁底边 100px，保留完整 PNG 底图中间产物；最终 1024×1436）：
   - `fanqie-niunao/01-cover-final.jpg`
   - `fanqie-niunao/02-ingredients-final.jpg`
   - `fanqie-niunao/03-saute-final.jpg`
   - `fanqie-niunao/04-simmer-final.jpg`
   - `fanqie-niunao/05-finish-detail-final.jpg`

7. 目视检查：5 页均为黑底俯拍、暖色食物；过程页文字无漏字/错字；选第 03 页为最强页；生成 1200×1200 联系表。

## 实际生成产物 vs 中间产物

- **实际生成照片底图**：`out/*-base.png`（Magpie/Hunyuan）。
- **实际带字成图**：`03-saute.png`、`04-simmer.png`、`05-finish-detail.png`（skill 脚本叠字）；`01-cover.png`、`02-ingredients.png` 为无字页。
- **最终交付 JPEG**：`*-final.jpg`（裁水印后转码，均 <2MB）。
- **联系表**：`contact-sheet.jpg` 为 Pillow 合成的整组检查图，不是单张生成照片。

## 限制

- 默认 GPT 号池不可用；最终底图来自 Hunyuan，画幅为 2:3 而非严格 3:4。
- 本机无手写中文字体，气泡用 Hiragino Sans GB 近似，不是原参考图的手写笔迹。
- Hunyuan 底图自带右下角水印；最终 JPEG 裁掉底边 100px，原始带水印 PNG 全部保留。
- 菜谱是建议方案、未实做验证；AI 图不证明熟度或食品安全。

## 主 README 中文caption（ factual ）

> 暗调厨房手记：用「番茄牛腩」建议菜谱实际跑出 5 页黑底俯拍图文，过程页气泡由 skill 脚本逐字叠加；本页为最强的实际生成页，AI 生成示意，非真实烹饪实拍。
