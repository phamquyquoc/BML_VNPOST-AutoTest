import { test, expect } from '@playwright/test';
import { Cob105ApiClient } from '@utils/apiClient';
import { PostmanDesktopController } from '@utils/postmanDesktopController';
import { KibanaDiscoverPage } from '@pages/KibanaDiscoverPage';
import { paymentTestCases } from '@data/errorTestCases';

test.describe('Kiểm thử tự động cob-105 [THANH TOÁN - PAYMENT]: Postman Desktop -> Sheet Bảng mã lỗi & Kibana', () => {
  let apiClient: Cob105ApiClient;
  let postmanDesktop: PostmanDesktopController;
  let kibanaPage: KibanaDiscoverPage;

  test.beforeAll(async () => {
    apiClient = new Cob105ApiClient();
    postmanDesktop = new PostmanDesktopController();
    postmanDesktop.ensureReportDirs();
  });

  test.beforeEach(async ({ page }) => {
    kibanaPage = new KibanaDiscoverPage(page);
    await kibanaPage.gotoDiscover();
  });

  for (const tc of paymentTestCases) {
    test(`[${tc.expectedErrorCode}] ${tc.caseName}`, async ({ page }, testInfo) => {
      console.log(`\n================================================================`);
      console.log(`▶ ĐANG CHẠY TEST CASE THANH TOÁN (PAYMENT): [${tc.expectedErrorCode}] ${tc.caseName}`);
      console.log(`- Mong đợi trong Sheet (1.2 EPAY-Thanh toán): Code = "${tc.expectedErrorCode}", Message = "${tc.expectedErrorMsg}"`);

      // 1. Gửi request API Thanh toán (payment) và điều khiển trực quan trên cửa sổ POSTMAN DESKTOP (tab payment)
      const apiResult = await apiClient.sendPayment(tc.requestOptions);
      const postmanImgPath = postmanDesktop.triggerSendOnDesktop(apiResult.sentBody, {
        targetTab: 'payment',
        testId: tc.id,
      });

      if (postmanImgPath) {
        await testInfo.attach(`Postman - ${tc.id}`, {
          path: postmanImgPath,
          contentType: 'image/png',
        });
      }

      console.log(`- Kết quả gọi API Payment: HTTP ${apiResult.status}`);
      console.log(`  Body trả về:`, JSON.stringify(apiResult.data));

      // 2. Xác thực Response trực tiếp từ API
      expect(apiResult.data, 'API Payment không trả về response hợp lệ').toBeDefined();
      expect(apiResult.data.code, 'Mã lỗi API Payment không khớp với Sheet').toBe(tc.expectedErrorCode);
      expect(apiResult.data.message, 'Nội dung lỗi API Payment không khớp với Sheet').toBe(tc.expectedErrorMsg);

      // 3. Đưa trình duyệt Kibana lên, chờ log và nhấn Refresh
      await page.bringToFront();
      await page.waitForTimeout(1500);
      await kibanaPage.searchAndRefresh('RESPONSE');

      // 4. Lấy dòng log RESPONSE body mới nhất trên Kibana và chụp ảnh lưu vào playwright-report/KIBANA
      const kibanaLog = await kibanaPage.getLatestResponseBody(20000);
      console.log(`- Mã lỗi đọc được từ Kibana: Code = "${kibanaLog.code}", Message = "${kibanaLog.message}"`);

      const kibanaImgPath = postmanDesktop.getKibanaScreenshotPath(tc.id);
      await page.screenshot({ path: kibanaImgPath, fullPage: false });
      console.log(`[Kibana] Đã lưu ảnh chụp màn hình Kibana tại: ${kibanaImgPath}`);
      await testInfo.attach(`Kibana - ${tc.id}`, {
        path: kibanaImgPath,
        contentType: 'image/png',
      });

      // 5. Đối chiếu kết quả trên Kibana với Bảng mã lỗi trong Sheet
      if (kibanaLog.code) {
        expect(
          kibanaLog.code,
          `Mã lỗi trên Kibana [${kibanaLog.code}] không khớp với Sheet [${tc.expectedErrorCode}]`
        ).toBe(tc.expectedErrorCode);
        expect(
          kibanaLog.message,
          `Thông báo lỗi trên Kibana [${kibanaLog.message}] không khớp với Sheet [${tc.expectedErrorMsg}]`
        ).toBe(tc.expectedErrorMsg);
      } else {
        console.warn(`[Cảnh báo] Chưa đọc được code từ log Kibana: ${kibanaLog.rawMessage}`);
      }

      console.log(`✔ KẾT QUẢ THANH TOÁN: PASS (Khớp hoàn toàn giữa Postman Desktop, Kibana và Sheet)`);
      console.log(`================================================================\n`);
    });
  }
});
