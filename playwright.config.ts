import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load biến môi trường từ file .env
dotenv.config({ path: path.resolve(__dirname, '.env') });

export default defineConfig({
  testDir: './tests',
  /* Thời gian tối đa cho 1 testcase chạy (60 giây) */
  timeout: 60 * 1000,
  expect: {
    /* Thời gian tối đa chờ đợi các câu lệnh expect() (10 giây) */
    timeout: 10000
  },
  /* Chạy tuần tự từng test để điều khiển Postman Desktop và chụp ảnh báo cáo chính xác */
  fullyParallel: false,
  /* Không cho phép để sót test.only trên môi trường CI */
  forbidOnly: !!process.env.CI,
  /* Tự động chạy lại (retry) nếu testcase bị lỗi */
  retries: process.env.CI ? 2 : 0,
  /* Chạy 1 luồng (worker) duy nhất để đồng bộ giao diện Postman Desktop + Kibana */
  workers: 1,
  /* Cấu hình xuất báo cáo kết quả (HTML Report & danh sách trên Terminal) */
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }]
  ],
  /* Cấu hình dùng chung */
  use: {
    /* URL gốc của trang web cần test */
    baseURL: process.env.BASE_URL || 'https://orgew-kibana-dev.postpay.vn',

    /* Thu thập trace khi chạy lại test bị lỗi để dễ debug */
    trace: 'on-first-retry',

    /* Tự động chụp màn hình khi testcase bị fail */
    screenshot: 'only-on-failure',

    /* Tự động quay video khi testcase bị fail */
    video: 'retain-on-failure',

    /* Kích thước màn hình mặc định */
    viewport: { width: 1280, height: 720 },

    /* Bỏ qua lỗi SSL nội bộ nếu có */
    ignoreHTTPSErrors: true,
  },

  /* Chỉ chạy test trên trình duyệt Chrome / Chromium */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
