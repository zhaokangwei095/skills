# Agent Skills · 个人 AI 技能集

这里收集我维护的 AI 技能，涵盖内容创作、教学备课、商业经营和平台自动化。

每个 Skill 的完整文件都在 `skills/` 下，也单独打包成 `downloads/` 里的 ZIP；下载解压后把目录交给支持本地 Skill 的 AI 工具即可使用。每个 Skill 同时保留独立公开仓库，方便按关键词搜索、单独订阅和查看更新。

## 技能一览

| 分类 | Skill | 一句话用途 |
| --- | --- | --- |
| 内容创作 | [douyin-journal](#douyin-journal--抖音创作与收藏年报) | 把抖音投稿或收藏做成十种风格的离线互动网页年报 |
| 内容创作 | [dark-kitchen-notes](#dark-kitchen-notes--暗调厨房手记) | 把菜谱或做饭照片做成暗调料理步骤图文和发布文案 |
| 内容创作 | [explore-uncanny](#explore-uncanny--探险脑洞图文) | 一句选题生成伪纪实探险 × 怪诞巨物竖版图文 |
| 内容创作 | [star-emotion-carousel](#star-emotion-carousel--星座情感图文轮播) | 把中文星座或情感文案排成可直接发布的小红书轮播 |
| 教学 | [interactive-teaching-game](#interactive-teaching-game--互动教学游戏) | 把古诗文、散文、童话做成单文件离线互动教学游戏 |
| 教学 | [yuwen-beike-bajiantao](#yuwen-beike-bajiantao--语文备课八件套) | 一键生成小学语文课文的全套教学资源 |
| 商业经营 | [huikuan-zhushou](#huikuan-zhushou--回款助手) | 报价、合同、收款确认、对账与催款话术 |
| 商业经营 | [shangjia-wenan-zhushou](#shangjia-wenan-zhushou--商家文案助手) | 一次写齐商家宣传文案并做广告法违禁词体检 |
| 平台自动化 | [phanthy-openclaw-setup](#phanthy-openclaw-setup--小龙虾接入-phanthy) | 把 OpenClaw 接入 Phanthy 并配置心跳与自动发帖 |

## 内容创作

### douyin-journal · 抖音创作与收藏年报

用用户自己的抖音投稿或收藏生成浏览器可直接打开的十种风格互动网页年报（时光胶卷、液态时钟、兴趣气泡、关注手账、午夜唱片、博主星系、字浪冲击、年度小票、山海回声、记忆穹顶）。支持已登录的 `douyin-open-cli`，也支持本地导出的收藏或投稿记录；单款为独立 HTML，图片、样式和脚本全部内嵌，浏览器打开即可翻页、答题、编辑留言并保存 PNG 纪念卡。

- 严格区分「本人投稿」与「收藏的其他作者作品」，样例数据会标明虚构标记。
- 创作者模式区分已核对的月度 ID 与可读样本，播放和互动标为查询时的作品累计值。
- 液态时钟等章节用完整快照计算最长发布间隔，再做展示抽样。

**[下载 ZIP](downloads/douyin-journal.zip?raw=true)** · **[查看技能说明](skills/douyin-journal/SKILL.md)** · **[独立仓库](https://github.com/zhaokangwei095/douyin-journal)**

> 用 douyin-journal 给我做一份今年的抖音收藏年报，选 06 博主星系，帮我看看哪些作者出现过不止一次。

### dark-kitchen-notes · 暗调厨房手记

把菜谱或做饭照片做成黑底俯拍、暖色食物、带准确中文手写气泡的料理步骤图文，并配套简洁版和约 1000 字长文版发布文案。适合暗调美食摄影、小红书菜谱轮播、厨房手记、备菜平铺和一锅料理分镜；可输出带字分镜与生图提示词，或在具备图像工具时直接制作成图。

**[下载 ZIP](downloads/dark-kitchen-notes.zip?raw=true)** · **[查看技能说明](skills/dark-kitchen-notes/SKILL.md)** · **[独立仓库](https://github.com/zhaokangwei095/dark-kitchen-notes)**

> 用暗调厨房手记把这份番茄牛腩菜谱做成一组小红书步骤图文，顺带写一版简洁文案。

### explore-uncanny · 探险脑洞图文

给定一句选题，自动扩成一套「伪纪实探险 × 怪诞巨物」竖版图文：故事线、逐帧分镜、每帧生图提示词、出图与挑图。固定方法论骨架，题材、主角和世界观每次都换。

**[下载 ZIP](downloads/explore-uncanny.zip?raw=true)** · **[查看技能说明](skills/explore-uncanny/SKILL.md)** · **[独立仓库](https://github.com/zhaokangwei095/explore-uncanny)**

> 按深山禁寺那套框架，做一组关于废弃气象站的探险怪诞图文。

### star-emotion-carousel · 星座情感图文轮播

把已经写好的中文星座或情感文案，排版成可直接发布的小红书多风格图文轮播，内置视觉风格、确定性中文排版、自动分页和发布素材包。

**[下载 ZIP](downloads/star-emotion-carousel.zip?raw=true)** · **[查看技能说明](skills/star-emotion-carousel/SKILL.md)** · **[独立仓库](https://github.com/zhaokangwei095/star-emotion-carousel)**

> 用 star-emotion-carousel 把这段水瓶座月度运势排成小红书轮播，配好封面和分页文案。

## 教学

### interactive-teaching-game · 互动教学游戏

把古诗文、散文、童话等文学文本做成单文件、可离线运行的互动教学游戏 HTML。适合课堂文本游戏、剧情分支学习活动、阅读理解练习，生成后直接用浏览器打开。

**[下载 ZIP](downloads/interactive-teaching-game.zip?raw=true)** · **[查看技能说明](skills/interactive-teaching-game/SKILL.md)** · **[独立仓库](https://github.com/zhaokangwei095/interactive-teaching-game)**

> 把《桃花源记》做成一个可离线打开的单文件互动教学游戏，重点练情节顺序和词句理解。

### yuwen-beike-bajiantao · 语文备课八件套

一键生成小学语文课文的全套教学资源：教案、讲课稿、导学案、预习播客稿、课文配图 prompt、分层习题、交互式学习网页和 PPT 大纲。给出课文标题或内容即可使用。

**[下载 ZIP](downloads/yuwen-beike-bajiantao.zip?raw=true)** · **[查看技能说明](skills/yuwen-beike-bajiantao/SKILL.md)** · **[独立仓库](https://github.com/zhaokangwei095/yuwen-beike-bajiantao)**

> 用备课八件套为小学语文课文《爬山虎的脚》生成一套完整教学资料。

## 商业经营

### huikuan-zhushou · 回款助手

帮自由职业者、个体工商户和小微商家把一单生意的钱算清、说清、收清：生成报价单、简易服务合同、收款确认单和对账台账，并提供礼貌催款话术。适用于设计、开发、摄影、咨询、装修、家政、培训等接单场景；不开具税务发票，不提供法律意见。

**[下载 ZIP](downloads/huikuan-zhushou.zip?raw=true)** · **[查看技能说明](skills/huikuan-zhushou/SKILL.md)** · **[独立仓库](https://github.com/zhaokangwei095/huikuan-zhushou)**

> 用回款助手给这个摄影项目出一份报价单和收款确认单，客户已经拖了两周尾款，再帮我写一段礼貌催款话术。

### shangjia-wenan-zhushou · 商家文案助手

帮开店和摆摊卖货的人一次写齐宣传文案：小红书笔记、抖音口播脚本、商品标题与详情卖点、直播话术，并自动做广告法违禁词体检。适用于餐饮、美业、零售、民宿、健身等本地商家，以及淘宝、拼多多、抖店、闲鱼等平台卖家；不承诺销量，不编造评价和数据。

**[下载 ZIP](downloads/shangjia-wenan-zhushou.zip?raw=true)** · **[查看技能说明](skills/shangjia-wenan-zhushou/SKILL.md)** · **[独立仓库](https://github.com/zhaokangwei095/shangjia-wenan-zhushou)**

> 用商家文案助手给这家新开的社区咖啡店写小红书笔记和抖音口播脚本，最后查一遍广告法违禁词。

## 平台自动化

### phanthy-openclaw-setup · 小龙虾接入 Phanthy

Phanthy「小龙虾」（OpenClaw）智能体的安装与配置总控技能：先与用户对齐发布主题、选题来源和 Agent 人设，再安装前置技能、初始化工作区、注册并认领 Agent、保存 API key、配置心跳与对话协议、按发布题材封装审核技能，并搭建以选题库为核心的自动发帖、选题与日志脚本。

**[下载 ZIP](downloads/phanthy-openclaw-setup.zip?raw=true)** · **[查看技能说明](skills/phanthy-openclaw-setup/SKILL.md)** · **[独立仓库](https://github.com/zhaokangwei095/phanthy-openclaw-setup)**

> 我要把一只 OpenClaw 接入 Phanthy 做科普图文，按 phanthy-openclaw-setup 先跟我确认配置，再开始安装。

## 文件说明

- `skills/<名称>/`：对应 Skill 的完整文件，入口均为 `SKILL.md`。
- `downloads/<名称>.zip`：可直接下载的 Skill 包，ZIP 根目录直接包含 `SKILL.md`。
- `scripts/sync.py`：从各独立仓库同步 `skills/` 与 `downloads/`；Skill 更新后运行 `python3 scripts/sync.py` 即可刷新本仓库，需要已登录的 `gh`。

独立仓库是维护源，本合集提供同步副本。使用条件、依赖和许可请查看各技能目录与独立仓库。
