import { Page, Locator, expect } from '@playwright/test';

/**
 * BasePage chứa các phương thức dùng chung cho tất cả các trang (Page Object)
 */
export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Điều hướng tới đường dẫn cụ thể
   */
  async navigateTo(path: string = '/') {
    await this.page.goto(path);
  }

  /**
   * Chờ trang tải xong trạng thái mạng
   */
  async waitForPageLoad() {
    await this.page.waitForLoadState('domcontentloaded');
  }

  /**
   * Click vào phần tử một cách an toàn
   */
  async clickElement(locator: Locator) {
    await locator.waitFor({ state: 'visible' });
    await locator.click();
  }

  /**
   * Điền văn bản vào ô input
   */
  async fillInput(locator: Locator, text: string) {
    await locator.waitFor({ state: 'visible' });
    await locator.fill(text);
  }

  /**
   * Lấy nội dung text của phần tử
   */
  async getElementText(locator: Locator): Promise<string> {
    await locator.waitFor({ state: 'visible' });
    return (await locator.textContent()) ?? '';
  }

  /**
   * Kiểm tra URL hiện tại có khớp với mong đợi
   */
  async verifyUrlContains(urlPart: string) {
    await expect(this.page).toHaveURL(new RegExp(urlPart));
  }
}

