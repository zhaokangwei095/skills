# douyin-journal 演示记录

- 场景：虚构摄影账号「迟屿摄影」2026 年投稿复盘。
- 输入：Skill 内置的 `references/creator/snapshot.json` 与 `references/creator/story.json`。
- 实际运行：`python3 -B scripts/build.py references/creator/snapshot.json references/creator/story.json creator-receipt.html --mode creator --style receipt`。
- 图片：年度小票创作者年报实际页面截图；页面显示「年度小票 / 02」，当前选中「播放」，15 条作品累计播放 705,800，前三高与末两条与样例快照一致。
- 边界：使用公开虚构数据，未登录或查询真实抖音账号；数字为虚构样例的查询时作品累计值。演示图尺寸 746×540。
