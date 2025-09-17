@echo off
chcp 65001 >nul 2>&1
title Notepad Editor - Desktop Build Tool
echo.
echo =====================================================
echo       Notepad Editor - Desktop Build Tool
echo =====================================================
echo.

:MAIN_MENU
echo Choose an option:
echo.
echo [1] Test Electron App
echo [2] Build Windows Installer (.exe)
echo [3] Build Portable Version
echo [4] Build All Platforms
echo [5] Clean Build Cache
echo [0] Exit
echo.
set /p choice=Enter option (0-5): 

if "%choice%"=="1" goto TEST_RUN
if "%choice%"=="2" goto BUILD_WINDOWS
if "%choice%"=="3" goto BUILD_PORTABLE
if "%choice%"=="4" goto BUILD_ALL
if "%choice%"=="5" goto CLEAN_BUILD
if "%choice%"=="0" goto EXIT
goto INVALID_CHOICE

:TEST_RUN
echo.
echo [Test] Starting Electron app...
echo.
npm start
if errorlevel 1 (
    echo Error: Failed to start app
    pause
    goto MAIN_MENU
)
goto MAIN_MENU

:BUILD_WINDOWS
echo.
echo [Windows Build] Building Windows installer...
echo This will create an installable .exe file
echo.
npm run build:win
if errorlevel 1 (
    echo Error: Windows build failed
    pause
    goto MAIN_MENU
)
echo.
echo ✅ Windows installer build complete!
echo 📁 Output directory: dist\
echo 📦 Installer: Local Notepad Editor Setup.exe
echo.
explorer dist
pause
goto MAIN_MENU

:BUILD_PORTABLE
echo.
echo [Portable Build] Building portable app...
echo This will create a portable folder
echo.
npm run pack
if errorlevel 1 (
    echo Error: Portable build failed
    pause
    goto MAIN_MENU
)
echo.
echo ✅ Portable build complete!
echo 📁 Output directory: dist\win-unpacked\
echo 🚀 Executable: Local Notepad Editor.exe
echo.
explorer dist\win-unpacked
pause
goto MAIN_MENU

:BUILD_ALL
echo.
echo [All Platforms] Building all platform versions...
echo This may take a while...
echo.
npm run dist
if errorlevel 1 (
    echo Error: Multi-platform build failed
    pause
    goto MAIN_MENU
)
echo.
echo ✅ All platforms build complete!
echo 📁 Output directory: dist\
echo 💻 Platforms: Windows, macOS, Linux
echo.
explorer dist
pause
goto MAIN_MENU

:CLEAN_BUILD
echo.
echo [Clean] Cleaning build cache...
echo.
if exist dist rmdir /s /q dist
if exist node_modules\.cache rmdir /s /q node_modules\.cache
npm cache clean --force
echo.
echo ✅ Cache cleaned!
echo.
pause
goto MAIN_MENU

:INVALID_CHOICE
echo.
echo ❌ Invalid option, please try again
echo.
pause
goto MAIN_MENU

:EXIT
echo.
echo Thank you for using Notepad Editor build tool!
echo.
pause
exit