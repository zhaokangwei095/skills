## Description: <br>
一键生成小学语文课文全套教学资源(八件套):教案、讲课稿、导学案、预习播客稿、课文配图prompt、分层习题、交互式学习网页、PPT大纲。基于《义务教育语文课程标准(2022年版)》核心素养四维度,严格遵循 6 环节教学过程,输出可即用、教师友好的完整教学资源包。 <br>

This skill is ready for commercial/non-commercial use. <br>

## Publisher: <br>
[FILL_PUBLISHER_NAME](https://clawhub.ai/user/FILL_USERNAME) <br>

### License/Terms of Use: <br>
MIT <br>


## Use Case: <br>
小学语文教师输入课文标题与年级,即可在数分钟内获得结构完整、风格统一、可直接授课的八件套教学资源,包括可离线运行的学生互动学习网页。 <br>
适用于人教部编版小学语文 1-6 年级全部课文,支持古诗、童话、写景、人物等多种课文类型,无需教师手动拼凑资源。 <br>

### Deployment Geography for Use: <br>
China (Chinese language education, primary school) <br>

## Known Risks and Mitigations: <br>
Risk: 教师使用前需自审 AI 生成的课文内容准确性(尤其古诗原文、作者介绍等事实性信息)。 <br>
Mitigation: 在 SKILL.md 工作流中明确"关键事实(作者、原文)由教师核对,AI 仅辅助生成教学设计"。 <br>
Risk: 配图 prompt 输出后,仍需在第三方绘图工具中执行,部分平台可能不支持。 <br>
Mitigation: 在 platforms/setup-guide.md 中提供降级方案与多平台适配(Coze/Dify/GPTs/Claude)。 <br>


## Reference(s): <br>
- [ClawHub skill page](https://clawhub.ai/FILL_USERNAME/yuwen-beike-bajiantao) <br>
- [Publisher profile](https://clawhub.ai/user/FILL_USERNAME) <br>


## Skill Output: <br>
**Output Type(s):** [Text, Markdown, Code, HTML] <br>
**Output Format:** [Markdown 教学资源包 + 完整 HTML 单文件] <br>
**Output Parameters:** [课文标题(必需), 年级(可选), 课时(可选), 教材版本(可选)] <br>
**Other Properties Related to Output:** [生成内容严格遵循 2022 版课标核心素养四维,讲课稿完全口语化,习题严格分基础/提高/拓展三层,交互式网页单文件可离线运行。] <br>

## Skill Version(s): <br>
1.0.0 (initial release: 1 master prompt + 7 sub-prompts + 1 HTML template + 1 platform setup guide) <br>

## Ethical Considerations: <br>
本 skill 生成的 PPT 大纲、讲课稿、教学反思等内容应被视为"教学设计参考",教师应在使用前审阅、修订并按本校教学规范调整。 <br>
特别提醒:对古诗原文、作者生平、课文背景等事实性信息,使用前应核对教材原文。 <br>
不应将 AI 生成的"教学反思"直接发布到公开平台,作为教师本人反思使用即可。 <br>
