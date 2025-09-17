const { contextBridge, ipcRenderer } = require('electron');

// 向渲染进程暴露安全的API
contextBridge.exposeInMainWorld('electronAPI', {
    // 显示保存对话框
    showSaveDialog: () => ipcRenderer.invoke('show-save-dialog'),
    
    // 显示打开对话框
    showOpenDialog: () => ipcRenderer.invoke('show-open-dialog'),
    
    // 监听菜单事件
    onMenuNewFile: (callback) => ipcRenderer.on('menu-new-file', callback),
    onMenuSaveFile: (callback) => ipcRenderer.on('menu-save-file', callback),
    onMenuSaveAs: (callback) => ipcRenderer.on('menu-save-as', callback),
    onMenuRecycleBin: (callback) => ipcRenderer.on('menu-recycle-bin', callback),
    
    // 移除监听器
    removeAllListeners: (channel) => ipcRenderer.removeAllListeners(channel),
    
    // 获取平台信息
    platform: process.platform,
    
    // 应用信息
    appVersion: process.env.npm_package_version || '1.0.0'
});

// 增强Web应用的功能
window.addEventListener('DOMContentLoaded', () => {
    // 设置应用标题
    document.title = '本地记事本编辑器';
    
    // 添加Electron特有的样式类
    document.body.classList.add('electron-app');
    
    // 禁用右键菜单（可选）
    // document.addEventListener('contextmenu', (e) => e.preventDefault());
    
    // 阻止拖拽文件到窗口
    document.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.stopPropagation();
    });
    
    document.addEventListener('drop', (e) => {
        e.preventDefault();
        e.stopPropagation();
    });
});

console.log('Preload脚本已加载');