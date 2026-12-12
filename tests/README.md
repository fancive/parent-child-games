# 游戏验证

单元测试和静态检查：

```sh
npm ci
npm test
npm run lint
```

浏览器验证复用 Playwright。先从项目根目录启动静态服务器：

```sh
python3 -m http.server 8104 --bind 127.0.0.1
```

另开终端运行。`PLAYWRIGHT_MODULE` 可以指定现有 Playwright 安装路径；安装在当前项目时可省略。使用 Playwright 自带 Chromium 时可省略 `BROWSER_CHANNEL`。

```sh
PLAYWRIGHT_MODULE=/path/to/playwright BROWSER_CHANNEL=chrome node tests/mobile-layout.e2e.cjs
PLAYWRIGHT_MODULE=/path/to/playwright BROWSER_CHANNEL=chrome COLORING_BASE_URL=http://127.0.0.1:8104 node tests/coloring-game.e2e.cjs
PLAYWRIGHT_MODULE=/path/to/playwright BROWSER_CHANNEL=chrome NUMBER_BASE_URL=http://127.0.0.1:8104 node tests/number-game.e2e.cjs
PLAYWRIGHT_MODULE=/path/to/playwright BROWSER_CHANNEL=chrome ENGLISH_BASE_URL=http://127.0.0.1:8104 node tests/english-game.e2e.cjs
```

`MOBILE_BASE_URL` 可覆盖适配测试地址。`MOBILE_VIEWPORTS='[[390,844]]'` 可只重跑指定尺寸。

适配测试默认覆盖 320×568、390×844、844×390 和 1365×1000：

- 首页全部六个游戏入口、家长指南、成长记录、最近玩过的游戏及页面横向溢出。
- 涂画的颜色按钮尺寸、点按涂色、刷新恢复和切换画纸。
- 小熊超市接待顾客、调整报价、成交和打烊；捕获安全策略拦截。
- 小厨师打开食谱、检查 15 种食材的价格可见、买菜、骑车回家、翻炒、摆盘、上菜及重新购物。
- 小公主选择服装、完成展示和继续换装。

涂画专项另覆盖画笔、橡皮、撤销重做、清空确认、PNG 下载、离线打开和触屏绘制。截图保存到运行输出中的临时目录。浏览器模拟不替代 Android / iOS 真机验收。

数字冒险专项覆盖旧八关存档升级、原题和选项恢复、新增四关的实际答题、答错重试、积木点数、刷新恢复、键盘作答、十二枚徽章和重玩，并检查四种屏幕尺寸的横向溢出。

英语专项覆盖 320×568、390×844、1365×1000 的图片和拼读作答，逐题核对主题第 1 单元 14 词、拼读第 1 单元 22 词全部出现且不重复，第 6 题后仍继续本单元；检查各单元实际词数和最大 28 题进度的手机布局。另覆盖单个错词只练 1 题、答对自动换题、错误重试、连点防重复、末题自动收贴纸、退出后重开、旧存档保留、键盘和触屏、离线刷新。`ENGLISH_VIEWPORTS` 可指定尺寸。朗读回调与页面生命周期信号使用受控边界验证暂停与恢复推进，不验证设备实际音质或系统切换标签行为。截图与结果写入运行输出中的临时目录。
