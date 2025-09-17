@echo off
echo 启动本地记事本编辑器 (Electron版本)...
echo.

rem 检查Node.js是否安装
node --version >nul 2>&1
if errorlevel 1 (
    echo 错误: 未找到Node.js，请先安装Node.js
    pause
    exit /b 1
)

rem 检查Python是否安装
python --version >nul 2>&1
if errorlevel 1 (
    echo 错误: 未找到Python，请先安装Python
    pause
    exit /b 1
)

rem 检查是否已安装npm依赖
if not exist "node_modules" (
    echo 正在安装npm依赖...
    npm install
    if errorlevel 1 (
        echo 错误: npm依赖安装失败
        pause
        exit /b 1
    )
)

rem 检查Flask依赖
python -c "import flask" >nul 2>&1
if errorlevel 1 (
    echo 正在安装Python依赖...
    pip install Flask
    if errorlevel 1 (
        echo 错误: Python依赖安装失败
        pause
        exit /b 1
    )
)

echo 启动Electron应用...
npm start

pause