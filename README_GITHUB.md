# 本地记事本编辑器 📝

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Electron](https://img.shields.io/badge/Electron-38.1.0-47848f.svg)](https://electronjs.org/)
[![Flask](https://img.shields.io/badge/Flask-3.1.2-000000.svg)](https://flask.palletsprojects.com/)
[![Python](https://img.shields.io/badge/Python-3.13-3776ab.svg)](https://www.python.org/)

一个功能强大的本地记事本编辑器，基于Electron和Flask技术构建，提供Web版和桌面版两种使用方式。

![应用截图](assets/screenshot.png)

## ✨ 功能特性

### 📝 核心功能
- **文件管理**: 创建、编辑、保存、删除文本文件
- **智能内存**: 自动记录文件操作历史和内容缓存
- **回收站**: 安全删除机制，支持文件恢复
- **搜索功能**: 快速搜索文件名
- **最近文件**: 显示最近编辑的文件列表

### 🖥️ 双模式支持
- **Web版本**: 基于Flask的Web应用，在浏览器中运行
- **桌面版本**: 基于Electron的桌面应用，原生Windows体验

### 🛡️ 数据安全
- **本地存储**: 所有数据存储在本地，保护隐私
- **回收站机制**: 删除的文件可以恢复
- **自动备份**: 操作历史和文件元数据自动保存

## 🚀 快速开始

### 桌面版本（推荐）

1. **下载应用**
   ```bash
   git clone https://github.com/yourusername/local-notepad-editor.git
   cd local-notepad-editor
   ```

2. **安装依赖**
   ```bash
   npm install
   pip install -r requirements.txt
   ```

3. **运行桌面应用**
   ```bash
   npm start
   ```

4. **或者使用便携版**
   - 下载Release中的便携版
   - 解压后直接运行 `本地记事本编辑器.exe`

### Web版本

1. **启动Web服务**
   ```bash
   python notepad_app.py
   ```

2. **打开浏览器**
   访问 http://localhost:5000

## 📦 构建发布

### 构建桌面应用

```bash
# 构建Windows便携版
npm run pack

# 构建Windows安装程序
npm run build:win

# 构建所有平台
npm run dist
```

### 构建输出

- **便携版**: `dist/win-unpacked/本地记事本编辑器.exe`
- **安装程序**: `dist/本地记事本编辑器 Setup.exe`

## 🏗️ 技术架构

### 前端技术栈
- **Electron**: 跨平台桌面应用框架
- **HTML5/CSS3**: 现代化Web界面
- **JavaScript ES6+**: 交互逻辑
- **Bootstrap Icons**: 图标库

### 后端技术栈
- **Flask**: 轻量级Web框架
- **Python**: 文件操作和数据处理
- **JSON**: 数据持久化存储

### 架构图

```
┌─────────────────┐    ┌─────────────────┐
│   Electron App  │    │   Web Browser   │
│   (Desktop)     │    │   (Web Version) │
└─────────┬───────┘    └─────────┬───────┘
          │                      │
          └──────────┬───────────┘
                     │
            ┌────────▼────────┐
            │  Flask Server   │
            │  (localhost:5000) │
            └────────┬────────┘
                     │
        ┌────────────▼────────────┐
        │     File System         │
        │  ┌─────────────────────┐ │
        │  │    memory/          │ │
        │  │  (User Files)       │ │
        │  └─────────────────────┘ │
        │  ┌─────────────────────┐ │
        │  │  recycle_bin/       │ │
        │  │  (Deleted Files)    │ │
        │  └─────────────────────┘ │
        └─────────────────────────┘
```

## 📂 项目结构

```
local-notepad-editor/
├── 📁 assets/                # 应用资源文件
│   ├── icon.png              # 应用图标
│   ├── icon.ico              # Windows图标
│   └── screenshot.png        # 应用截图
├── 📁 static/                # 前端静态资源
│   ├── style.css             # 样式文件
│   └── script.js             # 前端逻辑
├── 📁 templates/             # HTML模板
│   └── index.html            # 主页面模板
├── 📁 memory/                # 用户文件存储
│   └── .gitkeep              # 保持目录
├── 📁 recycle_bin/           # 回收站
│   └── .gitkeep              # 保持目录
├── 📄 main.js                # Electron主进程
├── 📄 preload.js             # IPC通信脚本
├── 📄 notepad_app.py         # Flask后端服务
├── 📄 package.json           # npm配置
├── 📄 requirements.txt       # Python依赖
└── 📄 README.md              # 项目说明
```

## ⌨️ 快捷键

| 快捷键 | 功能 |
|--------|------|
| `Ctrl+N` | 新建文件 |
| `Ctrl+S` | 保存文件 |
| `Ctrl+Shift+S` | 另存为 |
| `Ctrl+Z` | 撤销 |
| `Ctrl+Y` | 重做 |
| `Ctrl+A` | 全选 |
| `F11` | 全屏模式 |
| `F12` | 开发者工具 |

## 🔧 开发指南

### 环境要求

- **Node.js**: 18.0.0+
- **Python**: 3.8+
- **npm**: 8.0.0+

### 开发模式

```bash
# 启动开发环境
npm run dev

# 或分别启动
python notepad_app.py  # 启动Flask服务器
npm start              # 启动Electron应用
```

### 调试

- **前端调试**: 按F12打开开发者工具
- **后端调试**: 查看终端中的Flask日志
- **主进程调试**: 使用Node.js调试器

## 🤝 贡献指南

欢迎贡献代码！请遵循以下步骤：

1. Fork 本仓库
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启Pull Request

### 开发规范

- 使用ESLint进行代码检查
- 遵循Python PEP8编码规范
- 编写必要的注释和文档
- 提交前进行测试

## 📋 Todo List

- [ ] 添加主题切换功能
- [ ] 支持Markdown语法高亮
- [ ] 添加自动保存功能
- [ ] 支持文件拖拽导入
- [ ] 添加插件系统
- [ ] 支持云同步
- [ ] 添加文件版本历史
- [ ] 支持多标签页编辑

## 🐛 问题报告

如果您发现了bug或有功能建议，请在 [Issues](https://github.com/yourusername/local-notepad-editor/issues) 页面报告。

## 📄 许可证

本项目采用 MIT 许可证。详见 [LICENSE](LICENSE) 文件。

## 🙏 致谢

- [Electron](https://www.electronjs.org/) - 跨平台桌面应用框架
- [Flask](https://flask.palletsprojects.com/) - Python Web框架
- [Bootstrap Icons](https://icons.getbootstrap.com/) - 图标库
- [electron-builder](https://www.electron.build/) - Electron应用打包工具

## 📞 联系方式

- 作者: [Your Name]
- 邮箱: your.email@example.com
- 项目主页: https://github.com/yourusername/local-notepad-editor

---

**如果这个项目对您有帮助，请给个⭐Star支持一下！** 🌟