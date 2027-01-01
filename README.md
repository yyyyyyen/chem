# 生化航线 · 期末闯关

25 级生物化学期末复习网页：把学习通题库和复习提纲整理成可刷题、可复习、可背大题的静态站点。

**在线地址：https://yyyyyyen.github.io/chem/**

## 内容

- 120 道学习通单选原题（80 道原答案 + 40 道补全答案）
- 37 道高频标记
- 10 道高分多选（从提纲十大专题改编）
- 10 道易考判断
- 2 道综合论述（8 个小问）
- 12 道基础例题
- 25 条应会知识点、18 个必背数字、27 条易混辨析
- 5 条题库勘误/说明

## 网页功能

- 每日 10 题、章节刷题、随机 20 题、限时 15 题
- 40 分制客观题模拟（20 单选 + 5 多选 + 10 判断，35 分钟）
- 多选专项、判断专项、错题重练、收藏夹
- 错题本自动记录；答对后标记为已掌握
- 考点室可遮住关键词自测
- 综合论述可展开参考答案并自评
- 每日任务、连续学习、实验积分、研究徽章
- 学习记录保存在浏览器 `localStorage`，不上传网络

## 文件

```text
index.html                         # 网页入口
assets/                            # 样式、题库数据、交互脚本
handbook.html                      # 打印版手册 HTML
生物化学期末冲刺手册.pdf            # 52 页 A4 手册
生物化学题库_含答案.csv              # 140 道题的可编辑题库
生化闯关.html                      # 单文件离线版
scripts/                           # 手册与单文件版生成脚本
.github/workflows/pages.yml        # GitHub Pages 自动部署
.nojekyll                          # 关闭 Jekyll 处理
```


## 上传到 `yyyyyyen/chem`

目标仓库目前是旧版“史纲闯关”站点。上传前请先删除仓库根目录的旧文件：

- `app.js`
- `data.js`
- `styles.css`
- `.github/workflows/jekyll-gh-pages.yml`
- `.github/workflows/static.yml`

然后把本文件夹里的**全部内容**放到仓库根目录：`index.html` 必须在最外层，不要套一层 `chem-github-upload` 文件夹。上传完成后，GitHub Actions 里的 **Deploy static site to Pages** 会自动运行；等它变绿后访问：

**https://yyyyyyen.github.io/chem/**

如果浏览器仍显示旧页面，先 `Cmd/Ctrl + Shift + R` 强制刷新，等 1—2 分钟再刷新。

## 本地预览

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

打开 <http://127.0.0.1:8765/>。

## 题库说明

- 原题库 80 道带“正确答案”的题保留原答案；40 道只有“我的答案”的题已依据教材和提纲补全。
- 已修正明显的 OCR/笔误，例如“岗崎→冈崎”“已糖→己糖”“DNAH→NADH”“黄嘌呤氧化物→黄嘌呤氧化酶”。
- 第 4 章第 8 题（NO/PKA 第二信使）、第 4 章第 5 题（甲状腺激素与糖代谢）、第 2 章第 7 题（Km 表述）存在表述争议，网页保留了学习通原答案并加了提示，**考试请优先向任课教师确认口径**。
- 第 12 章第 5 题模板链方向原作答 B，已按碱基互补配对校正为 C。
- 多选、判断、例题和大题为依据提纲整理的题型补充，并非学习通原题。

## 重新生成

修改 `assets/data.json` 后：

```bash
node scripts/generate_handbook.js
node scripts/bundle_single_file.js
```

然后用 Chrome 将 `handbook.html` 打印为 PDF 即可。
