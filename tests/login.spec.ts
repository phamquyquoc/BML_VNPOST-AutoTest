import { test } from '@fixtures/pageFixtures';
import userData from '@data/users.json';

test.describe('Kiểm thử chức năng Đăng nhập (Login E2E)', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('TC01 - Đăng nhập thành công với tài khoản hợp lệ', async ({ loginPage, inventoryPage }) => {
    await loginPage.login(userData.validUser.username, userData.validUser.password);
    await inventoryPage.verifyInventoryPageLoaded();
  });

  test('TC02 - Hiển thị lỗi khi đăng nhập bằng tài khoản bị khóa', async ({ loginPage }) => {
    await loginPage.login(userData.lockedOutUser.username, userData.lockedOutUser.password);
    await loginPage.verifyErrorMessage(userData.lockedOutUser.expectedError);
  });

  // Data-driven testing: Tự động tạo nhiều testcase từ danh sách dữ liệu trong file JSON
  for (const data of userData.invalidCredentials) {
    test(`TC03 - Kiểm tra thông báo lỗi khi: ${data.caseName}`, async ({ loginPage }) => {
      await loginPage.login(data.username, data.password);
      await loginPage.verifyErrorMessage(data.expectedError);
    });
  }
});

