# ChemiQuest · 有机化学掌握度闯关

一个 Duolingo 风格的有机化学复习网站：学习路径、单元挑战、XP、连续学习、5 颗爱心、错题本和掌握度报告。

**纯静态站点**：没有后端、没有构建步骤、没有第三方依赖，可以直接部署到 GitHub Pages。

## 本地运行

在项目目录执行：

```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

然后打开：

**http://127.0.0.1:4173**

也可以直接把 `index.html` 拖进浏览器。

## 部署到 GitHub Pages

### 方式一：最简单（推荐）

1. 新建一个 GitHub 仓库，例如 `chemi-quest`。
2. 把本目录的**全部文件**放在仓库根目录（`index.html` 必须在最外层，不要多包一层 `organic-quest/`）。
3. 推送到 `main` 分支。
4. 打开仓库的 **Settings → Pages**：
   - **Source** 选择 `Deploy from a branch`
   - **Branch** 选择 `main`
   - 目录选择 `/ (root)`
5. 保存后等待 1–2 分钟。

访问地址：

- 项目仓库：`https://<你的用户名>.github.io/chemi-quest/`
- 用户主页仓库（仓库名 `<用户名>.github.io`）：`https://<你的用户名>.github.io/`

因为站点使用相对路径，所以放在仓库子路径下也能正常工作。`.nojekyll` 已经放好，避免 GitHub Pages 用 Jekyll 处理静态文件。

### 方式二：命令行

```bash
git init
git add .
git commit -m "ChemiQuest: organic chemistry mastery quest"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main
```

推送后在 GitHub 仓库里设置 Pages 为 `main / (root)`。

## 内容

- 6 个单元、14 节课、6 个单元挑战（按原卷六个大题组织）
- 126 道原题：命名 22、选择 50、判断 24、应用 9、完成反应 16、合成 5
- 命名题使用 SVG 棍式结构；反应题使用原卷反应式图片；开放题先自答再对照参考答案自评
- 8 道单元挑战题（从单元题库随机抽）
- 20 道“掌握度挑战”（从全部题库随机抽）
- 错题本：答错自动收录，复习做对自动移除

## 掌握度怎么算

每道题记录最近一次答题结果和连续答对次数：

- 最近一次答错：该题掌握度 0
- 最近一次答对，但只连续答对 1 次：0.75
- 连续答对 2 次及以上：1.0

单元掌握度 = 该单元所有题目的平均值；总掌握度 = 全部题目的平均值。  
所以只做一遍、全对还不够，隔天再复习一遍才能把掌握度拉满。

## 数据与限制

- 进度保存在浏览器的 `localStorage` 里，键名 `chemiQuest.v2`。
- 部署到 GitHub Pages 后，每个访问者的进度仍然只存在**自己的浏览器**里，不会同步到服务器。
- 换浏览器、清缓存或使用无痕模式会丢失进度；可以在“设置”里导出 JSON 记录。
- 当前没有账号、后端和班级排行榜。如果要全班同步进度或做排行榜，需要再接一个后端。

## 文件

- `index.html`：页面骨架
- `styles.css`：Duolingo 风格的样式
- `data.js`：课程与题库
- `app.js`：学习路径、答题、掌握度、错题本、挑战逻辑
- `.nojekyll`：GitHub Pages 静态部署标记
- `README.md`：本说明
