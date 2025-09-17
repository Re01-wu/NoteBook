const { app, BrowserWindow, Menu, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const fs = require('fs');

// 保持窗口对象的全局引用
let mainWindow;
let flaskProcess;

// Flask服务器端口
const FLASK_PORT = 5000;

function createWindow() {
    // 创建浏览器窗口
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        minWidth: 800,
        minHeight: 600,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            enableRemoteModule: false,
            preload: path.join(__dirname, 'preload.js')
        },
        icon: path.join(__dirname, 'assets', 'icon.png'), // 应用图标
        show: false, // 初始不显示，等Flask启动后再显示
        titleBarStyle: 'default',
        frame: true
    });

    // 启动Flask服务器
    startFlaskServer();

    // 设置窗口标题
    mainWindow.setTitle('本地记事本编辑器');

    // 窗口准备好后显示
    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
        
        // 开发模式下打开开发者工具
        if (process.env.NODE_ENV === 'development') {
            mainWindow.webContents.openDevTools();
        }
    });

    // 当窗口关闭时触发
    mainWindow.on('closed', () => {
        mainWindow = null;
        stopFlaskServer();
    });

    // 阻止新窗口打开，在默认浏览器中打开链接
    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
        shell.openExternal(url);
        return { action: 'deny' };
    });

    // 创建菜单
    createMenu();
}

function startFlaskServer() {
    const pythonScript = path.join(__dirname, 'notepad_app.py');
    
    // 检查Python脚本是否存在
    if (!fs.existsSync(pythonScript)) {
        console.error('Flask应用文件不存在:', pythonScript);
        return;
    }

    try {
        // 启动Flask服务器
        flaskProcess = spawn('python', [pythonScript], {
            cwd: __dirname,
            env: { ...process.env, FLASK_ENV: 'production' }
        });

        flaskProcess.stdout.on('data', (data) => {
            console.log(`Flask: ${data}`);
        });

        flaskProcess.stderr.on('data', (data) => {
            console.error(`Flask错误: ${data}`);
        });

        flaskProcess.on('close', (code) => {
            console.log(`Flask进程退出，代码: ${code}`);
        });

        // 等待Flask服务器启动，然后加载页面
        setTimeout(() => {
            loadFlaskApp();
        }, 3000);

    } catch (error) {
        console.error('启动Flask服务器失败:', error);
        showErrorDialog('启动失败', '无法启动记事本编辑器服务。请确保Python已正确安装。');
    }
}

function loadFlaskApp() {
    if (mainWindow) {
        const flaskUrl = `http://localhost:${FLASK_PORT}`;
        
        mainWindow.loadURL(flaskUrl).catch((error) => {
            console.error('加载Flask应用失败:', error);
            
            // 如果加载失败，显示本地错误页面
            const errorHtml = `
                <html>
                <head>
                    <title>连接错误</title>
                    <style>
                        body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
                        .error { color: #d32f2f; }
                        .retry-btn { 
                            background: #1976d2; 
                            color: white; 
                            border: none; 
                            padding: 10px 20px; 
                            border-radius: 4px; 
                            cursor: pointer; 
                            margin-top: 20px; 
                        }
                    </style>
                </head>
                <body>
                    <h1 class="error">无法连接到记事本编辑器</h1>
                    <p>服务器可能还在启动中，请稍后重试。</p>
                    <button class="retry-btn" onclick="location.reload()">重试</button>
                </body>
                </html>
            `;
            
            mainWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(errorHtml)}`);
        });
    }
}

function stopFlaskServer() {
    if (flaskProcess) {
        console.log('停止Flask服务器...');
        flaskProcess.kill('SIGTERM');
        flaskProcess = null;
    }
}

function createMenu() {
    const template = [
        {
            label: '文件',
            submenu: [
                {
                    label: '新建文件',
                    accelerator: 'CmdOrCtrl+N',
                    click: () => {
                        if (mainWindow) {
                            mainWindow.webContents.send('menu-new-file');
                        }
                    }
                },
                {
                    label: '保存',
                    accelerator: 'CmdOrCtrl+S',
                    click: () => {
                        if (mainWindow) {
                            mainWindow.webContents.send('menu-save-file');
                        }
                    }
                },
                {
                    label: '另存为',
                    accelerator: 'CmdOrCtrl+Shift+S',
                    click: () => {
                        if (mainWindow) {
                            mainWindow.webContents.send('menu-save-as');
                        }
                    }
                },
                { type: 'separator' },
                {
                    label: '退出',
                    accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Ctrl+Q',
                    click: () => {
                        app.quit();
                    }
                }
            ]
        },
        {
            label: '编辑',
            submenu: [
                { label: '撤销', accelerator: 'CmdOrCtrl+Z', role: 'undo' },
                { label: '重做', accelerator: 'Shift+CmdOrCtrl+Z', role: 'redo' },
                { type: 'separator' },
                { label: '剪切', accelerator: 'CmdOrCtrl+X', role: 'cut' },
                { label: '复制', accelerator: 'CmdOrCtrl+C', role: 'copy' },
                { label: '粘贴', accelerator: 'CmdOrCtrl+V', role: 'paste' },
                { label: '全选', accelerator: 'CmdOrCtrl+A', role: 'selectall' }
            ]
        },
        {
            label: '查看',
            submenu: [
                { label: '重新加载', accelerator: 'CmdOrCtrl+R', role: 'reload' },
                { label: '强制重新加载', accelerator: 'CmdOrCtrl+Shift+R', role: 'forceReload' },
                { label: '开发者工具', accelerator: 'F12', role: 'toggleDevTools' },
                { type: 'separator' },
                { label: '实际大小', accelerator: 'CmdOrCtrl+0', role: 'resetZoom' },
                { label: '放大', accelerator: 'CmdOrCtrl+Plus', role: 'zoomIn' },
                { label: '缩小', accelerator: 'CmdOrCtrl+-', role: 'zoomOut' },
                { type: 'separator' },
                { label: '全屏', accelerator: 'F11', role: 'togglefullscreen' }
            ]
        },
        {
            label: '工具',
            submenu: [
                {
                    label: '回收站',
                    click: () => {
                        if (mainWindow) {
                            mainWindow.webContents.send('menu-recycle-bin');
                        }
                    }
                },
                { type: 'separator' },
                {
                    label: '打开数据目录',
                    click: () => {
                        const dataDir = path.join(__dirname, 'memory');
                        shell.openPath(dataDir);
                    }
                }
            ]
        },
        {
            label: '帮助',
            submenu: [
                {
                    label: '关于',
                    click: () => {
                        showAboutDialog();
                    }
                },
                {
                    label: '使用说明',
                    click: () => {
                        const readmePath = path.join(__dirname, 'README.md');
                        shell.openPath(readmePath);
                    }
                }
            ]
        }
    ];

    // macOS菜单调整
    if (process.platform === 'darwin') {
        template.unshift({
            label: app.getName(),
            submenu: [
                { label: '关于 ' + app.getName(), role: 'about' },
                { type: 'separator' },
                { label: '服务', role: 'services', submenu: [] },
                { type: 'separator' },
                { label: '隐藏 ' + app.getName(), accelerator: 'Command+H', role: 'hide' },
                { label: '隐藏其他', accelerator: 'Command+Shift+H', role: 'hideothers' },
                { label: '显示全部', role: 'unhide' },
                { type: 'separator' },
                { label: '退出', accelerator: 'Command+Q', click: () => app.quit() }
            ]
        });
    }

    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
}

function showAboutDialog() {
    dialog.showMessageBox(mainWindow, {
        type: 'info',
        title: '关于',
        message: '本地记事本编辑器',
        detail: '版本: 1.0.0\n\n一个功能强大的本地记事本编辑器\n支持文件管理、内存留存和回收站功能\n\n基于 Electron + Flask 构建',
        buttons: ['确定']
    });
}

function showErrorDialog(title, content) {
    dialog.showErrorBox(title, content);
}

// IPC通信处理
ipcMain.handle('show-save-dialog', async () => {
    const result = await dialog.showSaveDialog(mainWindow, {
        title: '保存文件',
        defaultPath: 'untitled.txt',
        filters: [
            { name: '文本文件', extensions: ['txt'] },
            { name: '所有文件', extensions: ['*'] }
        ]
    });
    return result;
});

ipcMain.handle('show-open-dialog', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
        title: '打开文件',
        filters: [
            { name: '文本文件', extensions: ['txt'] },
            { name: '所有文件', extensions: ['*'] }
        ],
        properties: ['openFile']
    });
    return result;
});

// 应用事件处理
app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
    // 在macOS上，应用和菜单栏通常会保持活跃，直到用户使用Cmd + Q明确退出
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    // 在macOS上，点击dock图标时重新创建窗口
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});

app.on('before-quit', () => {
    stopFlaskServer();
});

// 安全性：阻止新窗口创建
app.on('web-contents-created', (event, contents) => {
    contents.on('new-window', (event, navigationUrl) => {
        event.preventDefault();
        shell.openExternal(navigationUrl);
    });
});

// 设置应用用户模型ID (Windows)
if (process.platform === 'win32') {
    app.setAppUserModelId('com.notepad.editor');
}