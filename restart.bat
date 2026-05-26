@echo off
chcp 65001 >nul
echo 正在停止旧服务...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :8080') do (
  taskkill /PID %%a /F 2>nul
)
timeout /t 1 /nobreak >nul
echo 正在重新构建并启动...
npx quartz build --serve
