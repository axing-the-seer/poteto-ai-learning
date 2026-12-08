# POTETO 工程手册

独立的简体中文 AI 工程学习网站，依据 Lauren Tan 的公开演讲、访谈和开源资料编写；不代表本人或雇主。教学练习、对照和总结均单独标注。

## 本地运行
使用 Node.js 24。运行 `npm ci`、`npm run dev`，打开控制台给出的 /poteto-ai-learning/ 路径。提交前跑 `npm run check && npm test && npm run build`。开发和构建不需要任何外部账号密钥。

- `src/data/lessons.json`：课程、练习、流程、引用 ID。
- `src/data/sources.json`：已核查的来源与简短摘录。发布方的标题不是人物原话。
- `src/data/candidates.json`：只能打开官方原址自行核对的 X 线索，不计入已收录资料。
- `DAILY_UPDATE_SOP.md`：部署、巡检与故障恢复。
