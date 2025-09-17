# 本地记事本编辑器 - Electron版本

## 项目概述

这是一个基于Electron + Flask的本地记事本编辑器，将Web版本转换为独立的桌面应用程序。

## 技术架构

### 前端 (Electron)
- **Electron**: 跨平台桌面应用框架
- **主进程**: `main.js` - 管理应用生命周期和原生功能
- **渲染进程**: Web前端 - HTML/CSS/JavaScript
- **预加载脚本**: `preload.js` - 安全的IPC通信

### 后端 (Flask)
- **Flask**: 轻量级Web框架作为本地API服务器
- **Python**: 文件操作和数据管理
- **JSON**: 数据持久化存储

## 项目结构

```
Test/
├── main.js                    # Electron主进程
├── preload.js                 # IPC通信预加载脚本
├── package.json               # npm项目配置
├── notepad_app.py             # Flask后端服务
├── requirements.txt           # Python依赖
├── start-electron.bat         # Windows启动脚本
├── README-Electron.md         # Electron版本文档
├── assets/                    # 应用资源
│   ├── icon.svg              # 应用图标
│   ├── icon.png              # PNG图标
│   ├── icon.ico              # Windows图标
│   └── icon.icns             # macOS图标
├── templates/                 # Flask模板
│   └── index.html
├── static/                    # 静态资源
│   ├── style.css             # 样式文件(含Electron样式)
│   └── script.js             # 前端逻辑(含Electron集成)
├── memory/                    # 文件存储目录
└── recycle_bin/              # 回收站目录
```

## 功能特性

### 桌面应用特性
- ✅ 独立的桌面应用，无需浏览器
- ✅ 原生菜单栏和快捷键
- ✅ 系统托盘集成（计划中）
- ✅ 文件拖拽支持（计划中）
- ✅ 跨平台支持 (Windows/macOS/Linux)

### 应用功能
- ✅ 文件创建、编辑、保存、删除
- ✅ 智能内存管理和文件缓存
- ✅ 回收站功能
- ✅ 搜索和最近文件
- ✅ 实时编辑状态显示

### 用户体验
- ✅ 现代化界面设计
- ✅ 响应式布局
- ✅ 键盘快捷键支持
- ✅ 操作反馈和确认机制

## 安装和运行

### 开发环境要求
- Node.js 18+ 
- Python 3.8+
- npm 或 yarn

### 快速启动 (Windows)
```batch
# 双击运行启动脚本
start-electron.bat
```

### 手动启动
```bash
# 1. 安装npm依赖
npm install

# 2. 安装Python依赖
pip install -r requirements.txt

# 3. 启动应用
npm start
```

### 打包发布
```bash
# 构建所有平台
npm run dist

# 仅打包不发布
npm run pack

# 构建Windows版本
npm run build:win

# 构建macOS版本  
npm run build:mac

# 构建Linux版本
npm run build:linux
```

## 菜单和快捷键

### 文件菜单
- `Ctrl+N` - 新建文件
- `Ctrl+S` - 保存文件
- `Ctrl+Shift+S` - 另存为
- `Ctrl+Q` - 退出应用

### 编辑菜单
- `Ctrl+Z` - 撤销
- `Ctrl+Y` - 重做
- `Ctrl+X` - 剪切
- `Ctrl+C` - 复制
- `Ctrl+V` - 粘贴
- `Ctrl+A` - 全选

### 查看菜单
- `Ctrl+R` - 重新加载
- `F12` - 开发者工具
- `F11` - 全屏模式
- `Ctrl+0` - 重置缩放
- `Ctrl++` - 放大
- `Ctrl+-` - 缩小

### 工具菜单
- 回收站管理
- 打开数据目录

## 开发说明

### IPC通信
主进程和渲染进程通过IPC进行安全通信：

```javascript
// 渲染进程 (前端)
window.electronAPI.showSaveDialog()

// 主进程处理
ipcMain.handle('show-save-dialog', async () => {
    return await dialog.showSaveDialog(...)
})
```

### Flask集成
Electron应用会自动启动Flask服务器：

1. 主进程启动时创建Flask子进程
2. 等待Flask服务器启动完成
3. 在Electron窗口中加载Flask应用
4. 应用关闭时自动停止Flask进程

### 安全性
- 禁用Node.js集成
- 启用上下文隔离
- 使用预加载脚本安全通信
- 阻止外部链接在应用内打开

## 配置选项

### package.json配置
```json
{
  "build": {
    "appId": "com.notepad.editor",
    "productName": "本地记事本编辑器",
    "directories": {
      "output": "dist"
    },
    "files": ["**/*", "!node_modules/**/*"],
    "win": {
      "target": "nsis",
      "icon": "assets/icon.ico"
    }
  }
}
```

### 应用配置
可在`main.js`中调整：
- 窗口大小和最小尺寸
- Flask服务器端口
- 调试模式开关
- 安全策略设置

## 故障排除

### 常见问题

1. **Electron启动失败**
   ```bash
   # 删除node_modules重新安装
   rm -rf node_modules
   npm install
   ```

2. **Flask服务器无法启动**
   ```bash
   # 检查Python环境和依赖
   python --version
   pip install -r requirements.txt
   ```

3. **应用无法连接到后端**
   - 检查防火墙设置
   - 确认端口5000未被占用
   - 查看控制台错误信息

### 调试模式
开发时启用调试：
```bash
NODE_ENV=development npm start
```

## 路线图

### 即将推出的功能
- [ ] 系统托盘最小化
- [ ] 文件拖拽导入
- [ ] 自动更新机制
- [ ] 多主题支持
- [ ] 插件系统
- [ ] 云同步支持

### 性能优化
- [ ] 启动时间优化
- [ ] 内存使用优化
- [ ] 大文件处理改进

## 贡献指南

1. Fork项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启Pull Request

## 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 致谢

- [Electron](https://www.electronjs.org/) - 跨平台桌面应用框架
- [Flask](https://flask.palletsprojects.com/) - Python Web框架
- [Bootstrap Icons](https://icons.getbootstrap.com/) - 图标库

---

**享受您的桌面编写体验！** 🚀