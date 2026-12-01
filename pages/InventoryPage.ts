import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class InventoryPage extends BasePage {
  readonly pageTitle: Locator;
  readonly inventoryItems: Locator;
  readonly shoppingCartBadge: Locator;
  readonly shoppingCartLink: Locator;

  constructor(page: Page) {
    super(page);
    this.pageTitle = page.locator('.title');
    this.inventoryItems = page.locator('.inventory_item');
    this.shoppingCartBadge = page.locator('.shopping_cart_badge');
    this.shoppingCartLink = page.locator('.shopping_cart_link');
  }

  /**
   * Kiểm tra đã vào trang danh sách sản phẩm thành công
   */
  async verifyInventoryPageLoaded() {
    await this.verifyUrlContains('/inventory.html');
    await expect(this.pageTitle).toHaveText('Products');
  }

  /**
   * Thêm sản phẩm vào giỏ hàng theo tên sản phẩm
   */
  async addProductToCartByName(productName: string) {
    const productItem = this.inventoryItems.filter({ hasText: productName });
    const addToCartBtn = productItem.locator('button');
    await this.clickElement(addToCartBtn);
  }

  /**
   * Kiểm tra số lượng hiển thị trên biểu tượng giỏ hàng
   */
  async verifyCartItemCount(expectedCount: number) {
    if (expectedCount === 0) {
      await expect(this.shoppingCartBadge).toBeHidden();
    } else {
      await expect(this.shoppingCartBadge).toHaveText(String(expectedCount));
    }
  }
}

