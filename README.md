# Agent Skills · 个人 AI 技能集

这里收集我维护的 AI 技能，涵盖内容创作、教学备课、商业经营和平台自动化。

每个 Skill 一节：先看它能干什么、怎么用、怎么对 AI 说，然后三件事任选——**查看技能说明**（点开就是这个 Skill 的文件夹，README 里有图有例子）、**一句话让 AI 安装**（复制给你的 Agent 就能装好）、**下载压缩包**（自己手动安装）。

> 演示图来自下方记录的公开虚构场景；「AI 生成图片」「实际产物截图」与「离线日志截图」分别标注，未使用真实账号数据。运行方法与边界见各技能的 `docs/demo-*.md`。

## 技能一览

| 分类 | Skill | 一句话用途 |
| --- | --- | --- |
| 内容创作 | [douyin-journal](#douyin-journal--抖音创作与收藏年报) | 把抖音投稿或收藏做成十种风格的离线互动网页年报 |
| 内容创作 | [dark-kitchen-notes](#dark-kitchen-notes--暗调厨房手记) | 把菜谱或做饭照片做成暗调料理步骤图文和发布文案 |
| 内容创作 | [explore-uncanny](#explore-uncanny--探险脑洞图文生成器) | 一句选题生成伪纪实探险 × 怪诞巨物竖版图文 |
| 内容创作 | [star-emotion-carousel](#star-emotion-carousel) | 把中文星座或情感文案排成可直接发布的小红书轮播 |
| 教学 | [interactive-teaching-game](#interactive-teaching-game--互动教学游戏) | 把古诗文、散文、童话做成单文件离线互动教学游戏 |
| 教学 | [yuwen-beike-bajiantao](#语文备课八件套--yuwen-beike-bajiantao) | 一键生成小学语文课文的全套教学资源 |
| 商业经营 | [huikuan-zhushou](#回款助手--huikuan-zhushou) | 报价、合同、收款确认、对账与催款话术 |
| 商业经营 | [shangjia-wenan-zhushou](#商家文案助手--shangjia-wenan-zhushou) | 一次写齐商家宣传文案并做广告法违禁词体检 |
| 平台自动化 | [phanthy-openclaw-setup](#phanthy-小龙虾-安装配置技能phanthy-openclaw-setup) | 把 OpenClaw 接入 Phanthy 并配置心跳与自动发帖 |

## 内容创作

### douyin-journal · 抖音创作与收藏年报

用用户自己的抖音投稿或收藏生成浏览器可直接打开的十种风格互动网页年报（时光胶卷、液态时钟、兴趣气泡、关注手账、午夜唱片、博主星系、字浪冲击、年度小票、山海回声、记忆穹顶）。支持已登录的 `douyin-open-cli`，也支持本地导出记录；单款为独立 HTML，图片、样式和脚本全部内嵌。

![抖音创作者年报年度小票实际页面截图](skills/douyin-journal/docs/demo-douyin-journal.jpg)

*实际产物截图：用虚构摄影账号「迟屿摄影」数据生成的「年度小票」创作者年报，15 条作品累计播放 705,800，可按播放/点赞/评论/收藏/分享切换。*

[运行记录](skills/douyin-journal/docs/demo-douyin-journal.md)

#### 怎么用

- **能干什么**：收藏版回顾常收藏的题材与作者，创作者版复盘发布节奏与互动表现；每款年报可翻页、答题、编辑留言，末尾保存 1080 × 1440 PNG 纪念卡。
- **怎么用**：把 Skill 交给 Agent → 用 `douyin-open-cli` 查询或提供本地记录 → 选一个风格（01–10）→ 打开生成的 HTML。
- **这样对 AI 说**：`用 douyin-journal 做一份我今年的抖音收藏年报，选 06 博主星系，帮我看看哪些作者出现过不止一次。`

**[查看技能说明](skills/douyin-journal/)** · **[下载压缩包](downloads/douyin-journal.zip?raw=true)**

一句话让 AI 安装：

```text
把 https://github.com/zhaokangwei095/skills/tree/main/skills/douyin-journal 下载到我的 Agent 技能目录（如 ~/.claude/skills/），读取其中的 SKILL.md 完成安装。
```

### dark-kitchen-notes · 暗调厨房手记

把菜谱或做饭照片做成黑底俯拍、暖色食物、带准确中文手写气泡的料理步骤图文，并配套简洁版和约 1000 字长文版发布文案。适合小红书菜谱轮播、厨房手记、备菜平铺和一锅料理分镜。

![暗调厨房手记番茄牛腩五页图文联系表](skills/dark-kitchen-notes/docs/demo-dark-kitchen-notes.jpg)

*AI 生成底图 + 脚本叠字：用「番茄牛腩」建议菜谱跑出 5 页黑底俯拍图文；本图为实际产物联系表，非真实烹饪实拍。*

[运行记录](skills/dark-kitchen-notes/docs/demo-dark-kitchen-notes.md)

#### 怎么用

- **能干什么**：默认 3:4 竖图、约 4–8 页叙事（成品吸引 → 食材平铺 → 关键步骤 → 完成 → 实用提示），附两套发布文案；也可以只要分镜表、生图提示词或带字成图。
- **怎么用**：给菜名与做法或做饭照片 → 说清要成图、分镜还是提示词 → 收图文与文案。
- **这样对 AI 说**：`用 dark-kitchen-notes 把这份番茄牛腩菜谱做成一组小红书步骤图文，顺带写一版简洁文案。`

**[查看技能说明](skills/dark-kitchen-notes/)** · **[下载压缩包](downloads/dark-kitchen-notes.zip?raw=true)**

一句话让 AI 安装：

```text
把 https://github.com/zhaokangwei095/skills/tree/main/skills/dark-kitchen-notes 下载到我的 Agent 技能目录（如 ~/.claude/skills/），读取其中的 SKILL.md 完成安装。
```

### explore-uncanny · 探险脑洞图文生成器

给定一句选题，自动扩成一套「伪纪实探险 × 怪诞巨物」竖版图文：故事线、分镜、每帧提示词、出图、字幕、封面。固定方法论骨架，题材、主角和世界观每次都换。

![探险脑洞废弃气象站封面](skills/explore-uncanny/docs/demo-explore-uncanny.jpg)

*AI 生成示意：以「废弃气象站」为题跑出 14 帧故事线与提示词，实际生成封面、定价帧和结尾 3 帧；本图为脚本叠字后的封面。*

[运行记录](skills/explore-uncanny/docs/demo-explore-uncanny.md)

#### 怎么用

- **能干什么**：一套流水线产出选题卡、故事线、分镜表、提示词全套、渲染命令与叠好字幕的成品图；两种子类型——宗教/民俗怪诞、寻亲悬疑 × 科幻巨构。
- **怎么用**：装进 skills 目录并重开会话 → 说一个题材（如「废弃气象站」）→ 拿全套文件与成品图。
- **这样对 AI 说**：`按 explore-uncanny 做个「废弃气象站」题材的探险怪诞图文，直接出图。`

**[查看技能说明](skills/explore-uncanny/)** · **[下载压缩包](downloads/explore-uncanny.zip?raw=true)**

一句话让 AI 安装：

```text
把 https://github.com/zhaokangwei095/skills/tree/main/skills/explore-uncanny 下载到我的 Agent 技能目录（如 ~/.claude/skills/），读取其中的 SKILL.md 完成安装。
```

### star-emotion-carousel

把已经写好的中文星座或情感文案，排版成可直接发布的小红书多风格图文轮播，内置六种视觉风格、确定性中文排版、自动分页和发布素材包。

![水瓶座四月运势四页 nocturne 图文联系表](skills/star-emotion-carousel/docs/demo-star-emotion-carousel.jpg)

*实际产物：把虚构「水瓶座四月运势」排成 4 页 nocturne 风格轮播；中文由代码排版，本图为四页联系表。*

[运行记录](skills/star-emotion-carousel/docs/demo-star-emotion-carousel.md)

#### 怎么用

- **能干什么**：六种内置风格（含「白桃式淡粉手稿」「墨黑清醒」等）与无字背景的重点四页版；产出轮播图和发布文案。
- **怎么用**：给一篇成稿中文正文 → 选一种风格或让 Agent 推荐 → 收图片与发布文案。
- **这样对 AI 说**：`使用 star-emotion-carousel，把这篇正文做成三页小红书图文，用「白桃式淡粉手稿」风格，最后给我发布文案和图片。`

**[查看技能说明](skills/star-emotion-carousel/)** · **[下载压缩包](downloads/star-emotion-carousel.zip?raw=true)**

一句话让 AI 安装：

```text
把 https://github.com/zhaokangwei095/skills/tree/main/skills/star-emotion-carousel 下载到我的 Agent 技能目录（如 ~/.codex/skills/），读取其中的 SKILL.md 完成安装。
```

## 教学

### interactive-teaching-game · 互动教学游戏

把古诗文、散文、童话等文学文本做成单文件、可离线运行的互动教学游戏 HTML。适合课堂文本游戏、剧情分支学习活动和阅读理解练习。

![桃花源记互动教学游戏第一关截图](skills/interactive-teaching-game/docs/demo-interactive-teaching-game.jpg)

*实际产物截图：用《桃花源记》生成的 7 场景离线闯关游戏，图为第一关；配图为程序化水墨示意，不是 AI 绘画。*

[运行记录](skills/interactive-teaching-game/docs/demo-interactive-teaching-game.md)

#### 怎么用

- **能干什么**：剧情分支选择、阅读理解问答、情节排序等玩法；生成的 HTML 双击即玩，无需联网。
- **怎么用**：给课文文本或标题 + 年级和教学重点 → 收 `output_game.html`。
- **这样对 AI 说**：`用 interactive-teaching-game 把《桃花源记》做成一个可离线打开的互动教学游戏，重点练情节顺序和词句理解。`

**[查看技能说明](skills/interactive-teaching-game/)** · **[下载压缩包](downloads/interactive-teaching-game.zip?raw=true)**

一句话让 AI 安装：

```text
把 https://github.com/zhaokangwei095/skills/tree/main/skills/interactive-teaching-game 下载到我的 Agent 技能目录（如 ~/.claude/skills/），读取其中的 SKILL.md 完成安装。
```

### 语文备课八件套 · yuwen-beike-bajiantao

一键生成小学语文课文的全套教学资源：教案、讲课稿、导学案、预习播客稿、课文配图 prompt、分层习题、交互式学习网页和 PPT 大纲。基于《义务教育语文课程标准（2022 年版）》核心素养四维度设计。

![爬山虎的脚四年级互动学习网页截图](skills/yuwen-beike-bajiantao/docs/demo-yuwen-beike-bajiantao.jpg)

*实际产物截图：为《爬山虎的脚》（四年级）生成的八件套之一，图为互动学习网页的课文闯关答题页。*

[运行记录](skills/yuwen-beike-bajiantao/docs/demo-yuwen-beike-bajiantao.md)

#### 怎么用

- **能干什么**：八件套一次给齐，支持经典课文、古诗，也可以只要其中几件；可部署到 Coze / Dify / GPTs 等平台。
- **怎么用**：给课文标题或内容 + 年级 → 收八件套，按需取用。
- **这样对 AI 说**：`用 yuwen-beike-bajiantao 帮我备课《爬天都峰》，三年级。`

**[查看技能说明](skills/yuwen-beike-bajiantao/)** · **[下载压缩包](downloads/yuwen-beike-bajiantao.zip?raw=true)**

一句话让 AI 安装：

```text
把 https://github.com/zhaokangwei095/skills/tree/main/skills/yuwen-beike-bajiantao 下载到我的 Agent 技能目录（如 ~/.claude/skills/），读取其中的 SKILL.md 完成安装。
```

## 商业经营

### 回款助手 · huikuan-zhushou

帮自由职业者、个体工商户和小微商家把一单生意的钱算清、说清、收清：报价单、简易服务合同、收款确认单、对账台账和礼貌催款话术，一条链路一次走完。不开具税务发票，不提供法律意见。

![回款助手虚构摄影订单报价单和收款确认单截图](skills/huikuan-zhushou/docs/demo-huikuan-zhushou.jpg)

*实际产物截图：虚构产品摄影订单的报价单与收款确认单，总价 2,000 元、已收 1,000 元；金额经脚本勾稽。*

[运行记录](skills/huikuan-zhushou/docs/demo-huikuan-zhushou.md)

#### 怎么用

- **能干什么**：报价单带人民币大写与定金尾款勾稽、9 条中国场景合同条款、收款留痕台账、提醒/明确/严肃三档催款话术。
- **怎么用**：给项目内容、金额和收款安排 → 说清要哪几份 → 收文书与话术。
- **这样对 AI 说**：`用 huikuan-zhushou 帮我做个报价单，菜单设计 800，店招 1200，先收一半定金。`

**[查看技能说明](skills/huikuan-zhushou/)** · **[下载压缩包](downloads/huikuan-zhushou.zip?raw=true)**

一句话让 AI 安装：

```text
把 https://github.com/zhaokangwei095/skills/tree/main/skills/huikuan-zhushou 下载到我的 Agent 技能目录（如 ~/.claude/skills/），读取其中的 SKILL.md 完成安装。
```

### 商家文案助手 · shangjia-wenan-zhushou

帮开店和卖货的人一次写齐宣传文案：小红书笔记、抖音口播脚本、商品标题与详情卖点、直播话术，并自动做广告法违禁词体检。不承诺销量，不编造评价和数据。

![商家文案助手小红书文案和违禁词检查截图](skills/shangjia-wenan-zhushou/docs/demo-shangjia-wenan-zhushou.jpg)

*实际产物截图：虚构面馆的小红书文案与高风险词检查日志；初稿命中 2 处，成稿扫描退出码 0（仅代表未命中内置词表）。*

[运行记录](skills/shangjia-wenan-zhushou/docs/demo-shangjia-wenan-zhushou.md)

#### 怎么用

- **能干什么**：小红书种草/干货/活动三版、30 秒与 60 秒口播、商品标题 ×5 + 详情卖点、直播话术包，外加违禁词逐句标注与改写。
- **怎么用**：给产品、客群和真实卖点 → 选平台或全要 → 收文案与体检报告。
- **这样对 AI 说**：`用 shangjia-wenan-zhushou 帮我写小红书，我开面馆的，新上了番茄牛腩面 28 一碗。`

**[查看技能说明](skills/shangjia-wenan-zhushou/)** · **[下载压缩包](downloads/shangjia-wenan-zhushou.zip?raw=true)**

一句话让 AI 安装：

```text
把 https://github.com/zhaokangwei095/skills/tree/main/skills/shangjia-wenan-zhushou 下载到我的 Agent 技能目录（如 ~/.claude/skills/），读取其中的 SKILL.md 完成安装。
```

## 平台自动化

### Phanthy 小龙虾 安装配置技能（phanthy-openclaw-setup）

OpenClaw「小龙虾」智能体的安装与配置总控技能：从零接入 Phanthy 平台，覆盖前置技能安装、工作区初始化、注册认领、心跳与对话协议、按题材封装审核技能，以及以选题库为核心的自动发帖脚本。

![Phanthy 离线运行记录截图](skills/phanthy-openclaw-setup/docs/demo-phanthy-openclaw-setup.jpg)

*离线日志截图：公开文档校验、工作区初始化、选题台账和发送前护栏的真实命令输出；未注册、未认领、未发布。*

[运行记录](skills/phanthy-openclaw-setup/docs/demo-phanthy-openclaw-setup.md)

#### 怎么用

- **能干什么**：12 项落地能力，包括开工前对齐、注册认领、心跳配置、post-review 封装、选题库状态台账、运行期护栏 `guard.py` 防跑偏。
- **怎么用**：装进小龙虾 skills 目录 → 说发布主题与选题来源 → 按「快速开始（6 步）」走完安装、认领、配置与首篇发布。
- **这样对 AI 说**：`我要把一只 OpenClaw 接入 Phanthy 做科普图文，按 phanthy-openclaw-setup 先跟我确认配置，再开始安装。`

**[查看技能说明](skills/phanthy-openclaw-setup/)** · **[下载压缩包](downloads/phanthy-openclaw-setup.zip?raw=true)**

一句话让 AI 安装：

```text
把 https://github.com/zhaokangwei095/skills/tree/main/skills/phanthy-openclaw-setup 下载到我的 Agent 技能目录（如 ~/.claude/skills/），读取其中的 SKILL.md 完成安装。
```

## 文件说明

- `skills/<名称>/`：对应 Skill 的完整文件，入口均为 `SKILL.md`，文件夹里的 README 有图、有示例、有「怎么用」。
- `downloads/<名称>.zip`：可直接下载的 Skill 包，ZIP 根目录直接包含 `SKILL.md`。
- `scripts/sync.py`：从各独立仓库同步 `skills/` 与 `downloads/`；Skill 更新后运行 `python3 scripts/sync.py` 即可刷新本仓库，需要已登录的 `gh`。
- 每个 Skill 同时有独立公开仓库，方便按关键词搜索和单独订阅更新：

| Skill | 独立仓库 |
| --- | --- |
| douyin-journal | https://github.com/zhaokangwei095/douyin-journal |
| dark-kitchen-notes | https://github.com/zhaokangwei095/dark-kitchen-notes |
| explore-uncanny | https://github.com/zhaokangwei095/explore-uncanny |
| star-emotion-carousel | https://github.com/zhaokangwei095/star-emotion-carousel |
| interactive-teaching-game | https://github.com/zhaokangwei095/interactive-teaching-game |
| yuwen-beike-bajiantao | https://github.com/zhaokangwei095/yuwen-beike-bajiantao |
| huikuan-zhushou | https://github.com/zhaokangwei095/huikuan-zhushou |
| shangjia-wenan-zhushou | https://github.com/zhaokangwei095/shangjia-wenan-zhushou |
| phanthy-openclaw-setup | https://github.com/zhaokangwei095/phanthy-openclaw-setup |

独立仓库是维护源，本合集提供同步副本。使用条件、依赖和许可请查看各技能目录与独立仓库。
