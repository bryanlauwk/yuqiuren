# 积分榜页精简 + 年度回顾字体升级

## 1. 完整积分榜页：精简顶部横幅
- 拿掉横幅里的标题「2026 联赛积分榜」、三格统计（球员/场比赛/上期比赛）、标语「同一片球场 / 更好的我们」和背景大图。
- 只留一条窄窄的醒目横条：「2026 WRAPPED ↗」，点了回到首页的年度回顾。
- 积分榜（领奖台、搜索、明细）直接紧接在下面，首屏更清爽。

## 2. 年度回顾：参考 CNY Hits Tracker 的美术
CNY 那边好看的原因：超大粗体中文、紧凑行距、贴纸式倾斜标签、大小反差强烈。这里照做：
- 字体：换成 Bricolage Grotesque（英文/数字）+ Noto Sans SC 900（中文），取代现在偏细偏小的组合。
- 标题放大：手机约为屏宽的 18–23%（CNY 用 23vw），桌面上限约 10rem；行距 0.92，字距收紧。
- 主数字（积分、连冠、出赛）更大：手机约 32vw，桌面上限约 14rem；单位字放大、加粗。
- 球员名放大到接近标题尺寸，形成「标题→名字→数字」三级强烈对比。
- 章节编号（01 / 年度积分冠军）改成倾斜的彩色贴纸标签，像 CNY 的 -rotate-2 / -rotate-6 标签。
- 每章一个关键词高亮（如「巅峰」「狂飙」「未完待续」）用强调色块衬底。
- 手机窄屏（<400px）不再强制缩小到 2.4rem，改为按屏宽缩放。

## 技术细节
- `index.html` 加 Google Fonts：Bricolage Grotesque 700/800、Noto Sans SC 700/900。
- `src/index.css`：只改 `.wrap-*` 作用域（`.wrap-headline`、`.wrap-metric`、`.wrap-player-name`、`.wrap-kicker`、`.wrap-summary-grid strong`、`.wrap-milestones strong`），新增 `.wrap-hl` 高亮；删除 <400px 的固定字号覆盖。不影响积分榜其它页面字体。
- `SeasonWrappedScroll.tsx`：标题里的关键词包 `<span className="wrap-hl">`。
- `ArenaHero.tsx` 改为只渲染 Wrapped CTA 横条；`courtside.css` 删掉不再用的横幅样式。
- 在 402 / 1280 宽度截图检查：标题不溢出、长球员名换行正常、CTA 可点回首页。
