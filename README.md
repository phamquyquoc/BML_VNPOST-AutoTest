# Playwright UI E2E Automation Framework

Dự án kiểm thử tự động giao diện Web (UI E2E) sử dụng **Playwright** kết hợp **TypeScript** và mô hình **Page Object Model (POM)**.

## 1. Cấu trúc thư mục

```text
playwright-automation/
├── fixtures/
│   └── pageFixtures.ts       # Khởi tạo sẵn các Page Object để dùng trong test
├── pages/
│   ├── BasePage.ts           # Các hàm thao tác cơ bản dùng chung (click, fill, wait...)
│   ├── LoginPage.ts          # Quản lý locator và hành động của trang Đăng nhập
│   └── InventoryPage.ts      # Quản lý locator và hành động của trang Sản phẩm
├── test-data/
│   └── users.json            # Dữ liệu test (Data-Driven Testing)
├── tests/
│   ├── login.spec.ts         # Kịch bản test chức năng Đăng nhập
│   └── cart.spec.ts          # Kịch bản test chức năng Giỏ hàng
├── .env                      # Biến môi trường (URL, tài khoản...)
├── playwright.config.ts      # File cấu hình chính của Playwright
├── tsconfig.json             # Cấu hình TypeScript và đường dẫn viết tắt (@pages, @data...)
└── package.json              # Quản lý thư viện và các câu lệnh chạy test
```

## 2. Cài đặt (Chỉ cần làm lần đầu nếu chưa cài đủ trình duyệt)

Mở terminal tại thư mục `c:\VNPOST\playwright-automation` và chạy:

```bash
npm install
npx playwright install
```

## 3. Các lệnh chạy Testcase thông dụng

- **Chạy toàn bộ testcase (chế độ chạy ngầm - Headless):**
  ```bash
  npm test
  ```
- **Chạy test có hiển thị trình duyệt trực quan (Headed mode):**
  ```bash
  npm run test:headed
  ```
- **Mở giao diện điều khiển trực quan (Playwright UI Mode - Rất khuyên dùng để chọn và chạy từng testcase):**
  ```bash
  npm run test:ui
  ```
- **Chỉ chạy trên trình duyệt Chrome (Chromium):**
  ```bash
  npm run test:chromium
  ```
- **Chạy 1 file test cụ thể:**
  ```bash
  npx playwright test tests/login.spec.ts
  ```
- **Xem báo cáo kết quả dạng HTML sau khi chạy:**
  ```bash
  npm run report
  ```

## 4. Tự động sinh code (Codegen) cho trang web của bạn

Bạn có thể dùng công cụ ghi lại thao tác (Record) của Playwright để tự động lấy Locator và sinh code testcase nhanh chóng:

```bash
npx playwright codegen https://trang-web-cua-ban.com
```

