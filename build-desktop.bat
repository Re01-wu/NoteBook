@echo off
title 本地记事本编辑器 - 桌面软件打包工具
color 0A
echo.
echo ===================================================
echo           本地记事本编辑器 - 桌面软件打包工具
echo ===================================================
echo.

:MAIN_MENU
echo 请选择操作:
echo.
echo [1] 测试运行Electron应用
echo [2] 打包Windows安装程序 (.exe)
echo [3] 打包便携版 (免安装)
echo [4] 打包所有平台版本
echo [5] 清理构建缓存
echo [0] 退出
echo.
set /p choice=请输入选项 (0-5): 

if "%choice%"=="1" goto TEST_RUN
if "%choice%"=="2" goto BUILD_WINDOWS
if "%choice%"=="3" goto BUILD_PORTABLE
if "%choice%"=="4" goto BUILD_ALL
if "%choice%"=="5" goto CLEAN_BUILD
if "%choice%"=="0" goto EXIT
goto INVALID_CHOICE

:TEST_RUN
echo.
echo [测试运行] 启动Electron应用...
echo.
npm start
if errorlevel 1 (
    echo 错误: 启动失败，请检查依赖是否正确安装
    pause
    goto MAIN_MENU
)
goto MAIN_MENU

:BUILD_WINDOWS
echo.
echo [Windows打包] 正在构建Windows安装程序...
echo 这将创建一个可安装的.exe文件
echo.
npm run build:win
if errorlevel 1 (
    echo 错误: Windows打包失败
    pause
    goto MAIN_MENU
)
echo.
echo ✅ Windows安装程序构建完成！
echo 📁 输出目录: dist\
echo 📦 安装包: 本地记事本编辑器 Setup.exe
echo.
pause
goto MAIN_MENU

:BUILD_PORTABLE
echo.
echo [便携版打包] 正在构建便携版应用...
echo 这将创建一个免安装的文件夹
echo.
npm run pack
if errorlevel 1 (
    echo 错误: 便携版打包失败
    pause
    goto MAIN_MENU
)
echo.
echo ✅ 便携版构建完成！
echo 📁 输出目录: dist\win-unpacked\
echo 🚀 可直接运行: 本地记事本编辑器.exe
echo.
pause
goto MAIN_MENU

:BUILD_ALL
echo.
echo [全平台打包] 正在构建所有平台版本...
echo 这可能需要较长时间，请耐心等待...
echo.
npm run dist
if errorlevel 1 (
    echo 错误: 全平台打包失败
    pause
    goto MAIN_MENU
)
echo.
echo ✅ 全平台版本构建完成！
echo 📁 输出目录: dist\
echo 💻 支持平台: Windows, macOS, Linux
echo.
pause
goto MAIN_MENU

:CLEAN_BUILD
echo.
echo [清理缓存] 正在清理构建缓存...
echo.
if exist dist rmdir /s /q dist
if exist node_modules\.cache rmdir /s /q node_modules\.cache
npm cache clean --force
echo.
echo ✅ 缓存清理完成！
echo.
pause
goto MAIN_MENU

:INVALID_CHOICE
echo.
echo ❌ 无效选项，请重新选择
echo.
pause
goto MAIN_MENU

:EXIT
echo.
echo 感谢使用本地记事本编辑器打包工具！
echo.
pause
exit