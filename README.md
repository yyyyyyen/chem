# 史纲闯关 · 期末考点自测

一个 Duolingo 风格的中国近现代史纲要期末自测网站，纯静态、零依赖、零构建，可直接部署到 GitHub Pages。

## 内容规模

- 24 组挖空 · 113 个空（每组 4—7 空，少数挖不了的知识点保留 3 空）
- 77 道选择/多选（67 单选 + 10 多选）
- 36 道判断
- 8 道事件排序
- 8 道对应关系配对
- 10 道关键词填空
- 合计 **163 道自测题**
- 6 个单元，18 节课，6 个单元挑战，另有 20 题综合挑战

## 功能

- Duolingo 风格学习路径：单元、关卡、单元挑战
- 5 颗爱心、XP、连续学习天数、每日目标
- 错题自动进入错题本，复习做对后自动移除
- 掌握度：最近一次答对 + 连续答对次数
- 综合挑战随机抽 20 题，答后按薄弱单元给报告
- 学习记录保存在浏览器 `localStorage`，可导出 JSON

## 本地预览

在本目录执行：

```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

打开：

**http://127.0.0.1:4173/**

## 部署到你的 GitHub Pages

目标仓库：`https://github.com/yyyyyyen/chem`  
目标网址：**https://yyyyyyen.github.io/chem/**

1. 打开仓库 `chem`。
2. 把本文件夹里的**全部文件**上传到仓库根目录：
   - `index.html`
   - `styles.css`
   - `data.js`
   - `app.js`
   - `favicon.svg`
   - `.nojekyll`
   - `README.md`
3. 注意：上传文件，不要把整个 `史纲闯关` 文件夹再套一层；`index.html` 必须在仓库最外层。
4. 进入仓库 **Settings → Pages**：
   - Source：`Deploy from a branch`
   - Branch：`main`
   - 目录：`/ (root)`
5. 保存，等待 1—2 分钟，打开 https://yyyyyyen.github.io/chem/ 。

网站全部使用相对路径，放在仓库子路径下也能正常工作。`.nojekyll` 可以避免 GitHub Pages 用 Jekyll 处理静态文件。

## 更新后如果页面没变

- 先强制刷新：`Ctrl/Cmd + Shift + R`
- 或者把 `index.html` 里 `styles.css?v=...`、`data.js?v=...`、`app.js?v=...` 后面的版本号改大一点再上传
- 检查是否把文件上传到了仓库根目录，而不是子文件夹

## 文件说明

- `index.html`：页面骨架
- `styles.css`：Duolingo 风格样式与新增题型样式
- `data.js`：完整题库
- `app.js`：学习路径、答题、掌握度、错题本、综合挑战
- `favicon.svg`：红色“史”字图标
- `.nojekyll`：GitHub Pages 静态部署标记

## 说明

内容依据三份复习材料与昨天的 71 题选择题版整理、扩展；挖空和判断题按“期末高频 + 易混点”重写。考试范围以老师课件和指定教材为准。
