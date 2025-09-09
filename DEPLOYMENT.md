# AI图像转换器 - 部署指南

这是一个基于Next.js的AI图像风格转换应用，使用JiMeng AI API进行图像处理。

## 项目特性

- 🎨 多种预设艺术风格（油画、水彩、卡通、素描等）
- 🤖 自定义风格提示词
- 🔑 API密钥管理和使用量监控
- 📱 响应式设计，支持移动端
- ⚡ 实时生成进度显示

## 本地开发

1. 安装依赖：
```bash
pnpm install
```

2. 启动开发服务器：
```bash
pnpm dev
```

3. 访问 http://localhost:3000

## 部署方式

### 方式一：Vercel部署（推荐）

1. 将项目推送到GitHub
2. 在Vercel中导入项目
3. 自动部署完成

### 方式二：Netlify部署

1. 构建项目：
```bash
pnpm build
```

2. 使用Netlify CLI部署：
```bash
npx netlify-cli deploy --prod --dir=out
```

### 方式三：其他静态托管平台

项目已配置为静态导出，可以部署到任何支持静态文件的平台：
- GitHub Pages
- Cloudflare Pages  
- AWS S3 + CloudFront

## 环境变量

项目不需要服务器端环境变量，所有API调用都在客户端进行。

## API配置

应用使用JiMeng AI API，用户需要：
1. 获取JiMeng AI API密钥
2. 在应用中输入密钥进行验证
3. 每次图像转换消耗1个积分

## 技术栈

- Next.js 14
- TypeScript
- Tailwind CSS
- shadcn/ui组件库
- Radix UI
- Lucide React图标

## 项目结构

```
├── app/
│   ├── api/
│   │   ├── generate-image/    # 图像生成API
│   │   └── validate-key/      # 密钥验证API
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx              # 主页面
├── components/
│   └── ui/                   # UI组件库
├── public/                   # 静态资源
└── styles/                   # 样式文件
```

## 注意事项

- 项目已配置为静态导出模式
- API路由在静态导出中会转换为客户端调用
- 图像处理完全依赖外部JiMeng AI服务
- 建议在生产环境中配置CDN加速
