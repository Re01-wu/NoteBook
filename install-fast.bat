@echo off
echo 使用国内镜像加速安装...
echo.

rem 设置淘宝镜像源
npm config set registry https://registry.npmmirror.com
npm config set electron_mirror https://cdn.npmmirror.com/binaries/electron/
npm config set electron_builder_binaries_mirror https://cdn.npmmirror.com/binaries/

echo 当前npm配置:
npm config get registry
npm config get electron_mirror

echo.
echo 开始安装 Electron 和 electron-builder...
npm install electron electron-builder --save-dev

echo.
echo 安装完成！
pause