import { test } from '@fixtures/pageFixtures';
import userData from '@data/users.json';

test.describe('Kiểm thử chức năng Giỏ hàng (Shopping Cart E2E)', () => {
  test.beforeEach(async ({ loginPage, inventoryPage }) => {
    await loginPage.goto();
    await loginPage.login(userData.validUser.username, userData.validUser.password);
    await inventoryPage.verifyInventoryPageLoaded();
  });

  test('TC04 - Thêm sản phẩm vào giỏ hàng thành công', async ({ inventoryPage }) => {
    await inventoryPage.verifyCartItemCount(0);
    await inventoryPage.addProductToCartByName('Sauce Labs Backpack');
    await inventoryPage.verifyCartItemCount(1);

    await inventoryPage.addProductToCartByName('Sauce Labs Bike Light');
    await inventoryPage.verifyCartItemCount(2);
  });
});

