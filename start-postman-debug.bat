@echo off
echo Đang tắt Postman hiện tại...
taskkill /F /IM Postman.exe /T >nul 2>&1
timeout /t 2 >nul

echo Đang khởi động Postman với Remote Debugging Port 9222...
start "" "C:\Users\LENOVO\AppData\Local\Postman\app-12.35.2\Postman.exe" --remote-debugging-port=9222

echo Đã bật Postman thành công tại cổng 9222!
echo Bây giờ bạn có thể chạy test Playwright để điều khiển Postman trực tiếp.

