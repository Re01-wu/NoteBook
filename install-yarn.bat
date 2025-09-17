@echo off
echo 使用 Yarn 加速安装...
echo.

rem 检查yarn是否安装
yarn --version >nul 2>&1
if errorlevel 1 (
    echo 安装 Yarn...
    npm install -g yarn
)

rem 设置yarn镜像源
yarn config set registry https://registry.npmmirror.com
yarn config set electron_mirror https://cdn.npmmirror.com/binaries/electron/

echo 使用 Yarn 安装依赖...
yarn add electron electron-builder --dev

echo.
echo 安装完成！
pause