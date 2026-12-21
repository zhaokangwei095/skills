# 使用示例:《爬天都峰》八件套生成

本目录展示一个完整的使用示例 —— 用本 skill 为小学语文三年级课文《爬天都峰》生成全套教学资源。

## 用户输入

```
帮我准备《爬天都峰》这节课,三年级,部编版,2 课时
```

## Skill 提取的信息

| 字段 | 值 | 来源 |
|------|------|------|
| 课文标题 | 爬天都峰 | 用户输入 |
| 年级 | 三年级 | 用户输入 |
| 教材版本 | 部编版 | 用户输入 |
| 课时数 | 2 课时 | 用户输入 |

## Skill 的工作流(节选)

### 步骤 1: 加载主系统提示词
读取 `prompts/main-system.md`,作为角色身份。

### 步骤 2: 加载各分项提示词
依次读取 7 个分项提示词,准备生成。

### 步骤 3: 逐项生成(可并行)
调用各分项提示词,填充 `{课文标题}` = "爬天都峰"、`{X}` = "三"等占位符。

### 步骤 4: 整合输出
将 8 项资源打包输出。

## 期望输出(节选)

> 📋 **基本信息**
> - 课文:《爬天都峰》
> - 年级:三年级 | 课时:2 课时 | 教材:部编版
> - 作者:黄亦波
> - 资源项数:8

### 一、教案(节选)

#### 教学目标

**(一)文化自信**
1. 感受黄山雄奇险峻的自然美,体会祖国山河的壮丽
2. 理解"勇于攀登、不畏困难"的中华民族精神

**(二)语言运用**
1. 认识"陡、链、颤"等 6 个生字,会写"爬、峰、顶"等 8 个字
2. 理解"犹豫、终于、汲取"等词语
3. 正确、流利、有感情地朗读课文

**(三)思维能力**
1. 通过抓关键词理解老爷爷和我爬天都峰的艰难
2. 梳理爬山的过程,把握课文主要内容

**(四)审美创造**
1. 体会"我"和老爷爷相互鼓励的美好情谊
2. 学会用动作、语言、神态描写表现人物品质

#### 教学过程(节选)

**环节 1:导入(4min)**
- 展示天都峰图片,提问:"看到这座山峰,你想说什么?"
- 揭示课题,引出"爬"字,激发兴趣

**环节 2:初读(7min)**
- 学生自由朗读,圈出生字
- 同桌互查生字读音
- 默读思考:课文讲了一件什么事?

**环节 3:精读(18min)**
- 抓住"我"爬山的动作("攀着""手脚并用")体会艰难
- 抓住"我"和老爷爷的对话体会互相鼓励
- 指导朗读对话部分

**环节 4-6:略**(完整版见实际生成)

### 五、课文配图(节选)

**场景1:天都峰远景**
- **描述**:陡峭的天都峰耸立在黄山之巅,云雾缭绕,气势磅礴
- **Prompt**: `A majestic mountain peak standing tall in Huangshan, China, with steep rocky cliffs, swirling clouds and mist at the base, traditional Chinese landscape painting style with modern photographic quality, golden sunlight illuminating the peak, no people, no text, 16:9 aspect ratio, ultra detailed, 8k`

**场景2:小朋友奋力攀爬**
- **描述**:一个扎马尾的小女孩在陡峭的岩壁上努力攀爬,旁边有铁链
- **Prompt**: `A determined young Chinese girl with ponytail climbing steep rocky cliff using iron chains, mountains in background, sunlight from above, traditional Chinese school child clothing, children's book illustration style with realistic elements, warm inspiring mood, no text, 16:9 aspect ratio`

**场景3:老少相互鼓励**
- **描述**:山顶上,小女孩和老爷爷互相竖起大拇指
- **Prompt**: `An elderly Chinese grandfather and a young school girl standing on mountain top, both giving thumbs up to each other with smiles, beautiful mountain vista in background, warm sunlight, traditional Chinese style illustration, heartwarming emotional moment, no text, 16:9 aspect ratio`

### 八、交互式学习网页(节选)

> HTML 文件由 `templates/interactive-web.html` 模板填充生成,文件名建议:`爬天都峰-互动学习.html`
> 双击即可在浏览器中打开,完全离线运行。

## 使用说明

1. **直接调用**:在 Claude Code 中输入完整指令,等待生成完成
2. **分步调用**:可以分批生成(先教案+讲课稿,再剩余)
3. **复用模板**:为不同课文重复使用本目录的指令模板

## 扩展用法

### 跨学科融合
```
基于《爬天都峰》生成数学课(测量山高)+ 美术课(画天都峰)的教学资源
```

### 单元整合
```
为人教版三年级上册第二单元(秋天主题)的所有课文生成八件套
```

### 对比教学
```
同时生成《爬天都峰》和《爬山虎的脚》的八件套,做对比教学设计
```
