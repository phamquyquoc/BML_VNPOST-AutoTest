# HƯỚNG DẪN TỰ ĐỘNG HÓA TEST COB-105: TRUY VẤN (INQUIRY) & THANH TOÁN (PAYMENT)

Dự án kiểm thử tự động trực quan trên **Chrome** kết hợp giữa 3 thành phần:
1. **Postman Desktop**: Tự động kích hoạt cửa sổ Postman trên màn hình, chuyển đúng tab (`inquiry` hoặc `payment`), thay đổi Body JSON theo từng kịch bản, tự bấm `Ctrl + Enter` (Send) và **tự động chụp ảnh màn hình lưu vào `playwright-report/PostMan/`**.
2. **Kibana Log**: Tự động mở trình duyệt **Chrome**, đăng nhập bằng tài khoản cấu hình trong `.env` (`KIBANA_USERNAME` / `KIBANA_PASSWORD`), tìm kiếm `RESPONSE`, bấm Refresh, trích xuất JSON log `c.g.interceptor.AppRequestLoggerFilter : RESPONSE body:` và **tự động chụp ảnh màn hình lưu vào `playwright-report/KIBANA/`**.
3. **Bảng mã lỗi (Sheet Excel)**: Đối chiếu mã lỗi (`code`) và thông báo (`message`) giữa Postman, Kibana và Sheet cho cả 2 nghiệp vụ:
   - **1.1 EPAY - Vấn tin / Truy vấn (`POST /merchant/v1/inquiry`)**: 12 kịch bản mã lỗi (`MC-86`, `MC-85`, `MC-07`, `MC-62`, `MC-63`, `MC-71`, `MC-17`, `MC-14`, `MC-15`, `MC-03`).
   - **1.2 EPAY - Thanh toán (`POST /merchant/v1/payment`)**: 7 kịch bản mã lỗi (`MC-86`, `MC-85`, `MC-14`, `MC-15`, `MC-67`, `MC-65`).

---

## 📁 Cấu trúc thư mục & Nơi lưu ảnh báo cáo

```
C:\VNPOST\playwright-automation\
├── playwright-report/
│   ├── KIBANA/                      # 📸 Nơi tự động lưu ảnh chụp màn hình KIBANA của từng testcase
│   ├── PostMan/                     # 📸 Nơi tự động lưu ảnh chụp màn hình POSTMAN DESKTOP của từng testcase
│   └── index.html                   # Báo cáo HTML tổng hợp của Playwright
├── utils/
│   ├── apiClient.ts                 # Gọi API Inquiry & Payment, tự động lấy token mới
│   └── postmanDesktopController.ts  # Điều khiển cửa sổ Postman Desktop & chụp ảnh lưu vào PostMan/
├── scripts/
│   ├── trigger-postman-desktop.ps1  # Script Win32 điều khiển Postman & chụp ảnh màn hình
│   └── verify-api-sheet.ts          # Chạy kiểm tra nhanh cả Inquiry (12 case) & Payment (7 case)
├── test-data/
│   └── errorTestCases.ts            # Danh sách kịch bản test Inquiry & Payment theo Sheet
├── pages/
│   └── KibanaDiscoverPage.ts        # Page Object Kibana (Auto login, search, refresh, trích xuất log)
└── tests/
    ├── cob105_inquiry.spec.ts       # Kịch bản E2E phần TRUY VẤN (inquiry) trên Chrome
    └── cob105_error_codes.spec.ts   # Kịch bản E2E phần THANH TOÁN (payment) trên Chrome
```

---

## 🚀 Các lệnh thực thi (Chỉ chạy trên Chrome)

### 1. Chạy riêng phần Truy vấn (`inquiry`) trên Chrome:
```powershell
npm run test:inquiry
```

### 2. Chạy riêng phần Thanh toán (`payment`) trên Chrome:
```powershell
npm run test:payment
```

### 3. Chạy cả Truy vấn + Thanh toán trên Chrome:
```powershell
npm run test:cob105
```

### 4. Chạy đối chiếu nhanh toàn bộ 19 kịch bản (Inquiry + Payment) với Sheet:
```powershell
npm run test:api
```

### 5. Mở báo cáo giao diện HTML của Playwright:
```powershell
npm run report
```
