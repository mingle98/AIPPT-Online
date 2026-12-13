# AIPPT Online

一个可独立部署、开箱即用的 **AI 演示文稿生成与在线演示** 工具。输入一个主题，调用你自己配置的 OpenAI 兼容大模型，即可流式生成 Markdown 幻灯片，并在浏览器里直接演讲、切换主题、设置背景、在线编辑。

本项目是“可乐AIPPT”项目的V1版本免费开源。AI 接口统一改为标准的 OpenAI 兼容协议。

## ✨ 功能特性

- **AI 一键生成**：输入主题与页数，流式输出 Markdown 幻灯片，打字机效果逐字呈现；生成时自动跟随滚动，你一上滚就停止跟随（右下角可一键恢复）。
- **在线演示**：基于 reveal.js 渲染，支持键盘翻页、演讲者备注、全屏演示、打印/导出。
- **多主题切换**：内置 white / black / beige / blood / dracula / night / simple / sky / solarized / moon 等主题，预览图与样式全部本地化，无需外网 CDN。
- **背景预设**：提供多款渐变背景，也支持自定义图片地址，配置保存到浏览器本地。
- **在线编辑**：集成 Vditor 编辑器，可随时修改生成的 Markdown 并实时同步到演示。
- **生成历史**：每次生成/载入的文稿都会保存到 localStorage，不会相互覆盖；左下角「历史记录」可随时回看、切换、删除旧文稿，刷新不丢失。最多保留 50 条，超出后自动淘汰最旧的。
- **主题持久化**：主题选择保存到本地并自动恢复；主题预览图、Reveal 样式均本地化，无外网依赖。
- **思考模式可控**：默认关闭模型思考/推理（如 Qwen3、DeepSeek-R1），显著加快生成速度；需要推理能力时可一键开启。
- **OpenAI 兼容**：任何实现 `/chat/completions` 的服务都能接入，兼容不支持思考参数的服务商会自动降级重试。

## 📷 效果预览

**生成页（Markdown 实时预览）**

![生成页 Markdown 预览](./public/imgs/ppt-md.png)

**在线编辑（Vditor）**

![在线编辑器](./public/imgs/ppt-editor.png)

**演示页（reveal.js）**

![演示页效果](./public/imgs/ppt-demo.png)

## 🚀 快速开始

### 环境要求

- Node.js 18+
- npm 9+（pnpm / yarn 亦可）

### 1. 安装依赖

```bash
npm install
```

### 2. 配置 AI 接口

复制环境变量示例文件并填写你自己的模型服务：

```bash
cp .env.example .env.local
```

编辑 `.env.local`：

```env
VITE_OPENAI_BASE_URL=https://api.openai.com/v1
VITE_OPENAI_API_KEY=sk-你的密钥
VITE_OPENAI_MODEL=gpt-4o-mini
# 可选：默认 false，关闭思考模式以加快生成
VITE_OPENAI_ENABLE_THINKING=false
```

> 除了环境变量，也可以在页面左下角的「接口设置」里直接填写，配置只保存在当前浏览器，不会上传。

### 3. 启动开发服务器

```bash
npm run dev
```

打开终端提示的地址（默认 <http://localhost:5173>）即可使用。

### 4. 构建与预览

```bash
npm run build     # 产物输出到 dist/
npm run preview   # 本地预览构建产物
```

## 🤖 支持的模型服务

只要服务实现了 OpenAI 的 `POST /chat/completions`（SSE 流式）接口，均可接入，例如：

| 服务商 | BASE_URL 示例 |
| --- | --- |
| OpenAI | `https://api.openai.com/v1` |
| 阿里云百炼（通义千问 compatible-mode） | `https://dashscope.aliyuncs.com/compatible-mode/v1` |
| DeepSeek | `https://api.deepseek.com/v1` |
| Moonshot（Kimi） | `https://api.moonshot.cn/v1` |
| Ollama | `http://localhost:11434/v1` |
| one-api / new-api | 你的中转服务地址 |

> 阿里云百炼等国内服务推荐使用其 **OpenAI 兼容模式** 地址。若服务商不认识 `enable_thinking` 参数，程序会自动去掉该参数重试，无需手动处理。

## 📁 项目结构

```
AIPPT-Online/
├── src/
│   ├── api/openai.ts            # OpenAI 兼容流式接口封装（含思考模式开关与降级）
│   ├── ai/pptPrompt.ts          # 生成幻灯片的提示词
│   ├── aippt/                   # 演示文稿渲染模块（reveal.js）
│   │   ├── aippt.vue            # 演示页：主题/背景/编辑/打印等
│   │   ├── demo.ts              # 示例 Markdown
│   │   ├── revealThemes.ts      # 主题样式映射（内联本地 CSS）
│   │   └── components/          # 主题中心
│   ├── components/              # Markdown 预览、Vditor 编辑器
│   ├── config/                  # 背景预设、常量与存储键
│   ├── pages/GeneratePage.vue   # 生成页（输入主题、设置、预览、历史记录抽屉）
│   ├── router/                  # 路由（生成页 / 演示页）
│   ├── store/                   # Pinia 文稿状态
│   ├── types/                   # TypeScript 类型
│   └── utils/                   # 存储等工具函数
├── public/
│   ├── themes/                  # 本地主题预览图
│   └── vditor/                  # Vditor 本地静态资源（图标/i18n/引擎/表情）
├── .env.example                 # 环境变量示例
└── README.md
```

## 🛠 常见问题

**Q：生成时一直显示「模型思考中...」？**
A：说明你使用的模型开启了思考/推理模式，思考阶段不产出正文。默认已关闭该模式；若你手动打开了「思考模式」，可在「接口设置」中关闭。部分大模型的复杂主题确实需要更长思考时间，属正常现象。

**Q：点击生成没有反应？**
A：检查左下角是否显示「接口已配置」，以及浏览器控制台是否有报错。确认 API Key 有效、BASE_URL 正确、模型名与服务商控制台一致。

**Q：演示页第一次打开有短暂白屏？**
A：页面已加入 loading 过渡；reveal.js 与主题样式均为本地资源，首次加载后会走浏览器缓存。

**Q：编辑器的图标/中文显示异常？**
A：Vditor 的图标、i18n、lute 引擎等资源已本地化到 `public/vditor/`，请确保部署时 `public` 目录一并上传。

## 📄 License

本项目沿用原项目的开源协议，详见 [LICENSE](./LICENSE)。
