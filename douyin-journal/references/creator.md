# 创作者年报

以同一账号的年度投稿为数据边界。用户指定创作者复盘时优先展示创作年报。需要浏览十个角度时给合集入口。仅有部分公开或可读投稿时，把统计描述成可读样本统计。

## 采集与导入

用 `python -B scripts/collect.py --mode creator --year YEAR --dir DATA` 查询已授权本人的投稿。时间区间按 UTC+8，年初至查询时刻或下一年年初。返回值中的可读投稿和被过滤的 ID 分开计数。作品日期足够时由 `published` 推算月分布。需要复核每月记录数可加 `--monthly`。服务端没有返回作品时不可推断用户没有创作。

也可将本人提供的导出归一为 `snapshot.json`，一个真实作品一个正整数 n。必须核对时间范围、去重、同名作者及作品归属。`published` 是 ISO 日期或带时区时间。`month` 为 1–12，仅在本年度月份明确时填写。`views`、`likes`、`comments`、`shares`、`saves` 分别代表查询时该作品累计播放、获赞、评论、分享、被收藏的非负整数。未知项省略或填 null，零值保留。`idCount` 是返回的去重投稿 ID 数。可选 `monthlyCounts` 是从一月到截止月逐月核对后的 ID 数组，和必须等于 idCount。图片路径为 `covers/01.jpg` 等。

```json
{"mode":"creator","sample":true,"owner":"示例作者","year":2026,"date":"2026-12-19","idCount":1,"items":[{"n":1,"title":"在海边等日落","published":"2026-05-16T18:30:00+08:00","views":830,"likes":45,"comments":2,"saves":11,"shares":5}]}
```

## 编辑与生成

从 [示例素材库](creator/story.json) 了解字段，实际使用按本人作品重写标题和故事，顶层设置 `mode` 为 `creator`。所有 `groups[].ids` 覆盖每条可读作品且仅一次，每一组对应一个选题系列。区分作品收到的互动和本人点过的赞。涉及评论时只引用已提供的评论文本。禁止用标题推测具体粉丝、完播率、收入或粉丝增长。

正文有明确出处的原句可以在 `closing` 引用。本人作品文本需通过 `douyin-open-cli video text --video-id ID` 实际获得或由用户提供，ID 来自本人查询或用户，标题和文稿各自标注。脚本默认只读投稿列表，保留可用的标题、日期、封面和指标。

生成 `python -B scripts/build.py DATA/snapshot.json STORY REPORT.html --mode creator --style 08`。每个主题按实际证据计算，有缺失的互动指标标记覆盖数量或省略。全套使用 `--style all` 和新目录中的 `index.html`。若目标是让别人试用，使用目录下的 [虚构快照](creator/snapshot.json) 和配套故事，严禁把真实资料装进公开包。
