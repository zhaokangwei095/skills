# yuwen-beike-bajiantao 运行记录

## 输入

- Skill 源码：`/tmp/skill-showcase/skills/yuwen-beike-bajiantao/`
- 演示课文：《爬山虎的脚》
- 年级：四年级（按课文实际教材位置修正）
- 默认：部编版、2 课时
- 全部产物仅写入：`/tmp/skill-runs/teaching/yuwen-beike-bajiantao/`

> 教材事实说明：《爬山虎的脚》在常用部编版教材中位于四年级上册；本演示按此事实标注“四年级”。

## 八件套产物

1. `01-教案.md`：四维核心素养目标、6 环节教学过程、板书、三层作业、教学反思。
2. `02-讲课稿.md`：口语化讲课稿，含提问、互动与朗读指导。
3. `03-导学案.md`：学习目标、预习、自主探究、合作探究、当堂检测（含答案）。
4. `04-预习播客稿.md`：约 950 字预习口语稿。
5. `05-课文配图.md`：3 个统一水彩风英文 prompt + 中文场景描述。
6. `06-分层习题.md`：基础/提高/拓展三层，均附参考答案。
7. `爬山虎的脚-互动学习.html`：单文件离线交互网页，6 个 Tab。
8. `07-PPT大纲.md`：正好 15 页结构化大纲。

## HTML 生成方式与修复记录

模板：`/tmp/skill-showcase/skills/yuwen-beike-bajiantao/templates/interactive-web.html`

构建脚本：`/tmp/skill-runs/teaching/yuwen-beike-bajiantao/build_interactive.py`

```bash
python3 /tmp/skill-runs/teaching/yuwen-beike-bajiantao/build_interactive.py
```

- 首次构建发现模板中的 `{选项A/B/C/D}` 等占位符重复出现，简单字典替换会把所有题目选项覆盖成同一组内容。
- 已改为“按文档出现顺序消费替换值列表”的方式重新生成；重新加载浏览器并核对 3 道游戏题、3 道检测题的选项均正确。
- 同时修正 `{X}年级` 为“四年级”、作者介绍重复姓名问题。
- 最终 HTML 为单文件、无外链依赖，约 24.3 KB。

## 浏览器验证与截图

```bash
orca tab create --url 'file:///private/tmp/skill-runs/teaching/yuwen-beike-bajiantao/%E7%88%AC%E5%B1%B1%E8%99%8E%E7%9A%84%E8%84%9A-%E4%BA%92%E5%8A%A8%E5%AD%A6%E4%B9%A0.html' --json
# browserPageId: f39180d4-3477-4f40-8559-5ca0f3390a00
orca viewport --page f39180d4-3477-4f40-8559-5ca0f3390a00 --width 1440 --height 900 --json
orca wait --page f39180d4-3477-4f40-8559-5ca0f3390a00 --load load --json
orca click --page f39180d4-3477-4f40-8559-5ca0f3390a00 --selector 'button[data-tab="game"]' --json
orca snapshot --page f39180d4-3477-4f40-8559-5ca0f3390a00 --interactive --json
orca click --page f39180d4-3477-4f40-8559-5ca0f3390a00 --selector '#q1 .quiz-option' --json
orca wait --page f39180d4-3477-4f40-8559-5ca0f3390a00 --text '答对啦' --json
orca screenshot --page f39180d4-3477-4f40-8559-5ca0f3390a00
```

截图路径：`/tmp/skill-runs/teaching/yuwen-beike-bajiantao/screenshot-yuwen.png`

- 截图尺寸：1440×900 PNG，约 400 KB（<2 MB）。
- 内容：实际生成的 HTML“互动游戏”Tab，第 1 题已点击正确答案，得分显示 10；不是手工 mockup。
- 已验证：Tab 切换、游戏题选项、答题反馈与加分均正常。
- 浏览器页已在任务结束时关闭。

## 限制

- 课文正文在 HTML 中按 4 段做了教学用节选/概述，未逐字完整复制教材全文。
- 未生成真实音频文件（播客稿仅供 TTS 使用）。
- 配图仅输出 prompt，未调用绘图工具生成配图文件。
- 未上传、未发布、未编辑源仓库或任何 README/git。
