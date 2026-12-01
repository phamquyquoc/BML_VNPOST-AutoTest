Write-Host "Đang tắt Postman hiện tại..." -ForegroundColor Yellow
Stop-Process -Name Postman -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

Write-Host "Đang khởi động Postman với Remote Debugging Port 9222..." -ForegroundColor Cyan
Start-Process "C:\Users\LENOVO\AppData\Local\Postman\app-12.35.2\Postman.exe" -ArgumentList "--remote-debugging-port=9222"

Write-Host "Postman đã khởi động xong tại cổng 9222!" -ForegroundColor Green

