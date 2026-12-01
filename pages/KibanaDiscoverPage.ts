import { Page, Locator } from '@playwright/test';

export interface KibanaLogData {
  rawMessage: string;
  code?: string;
  message?: string;
  body?: any;
}

export class KibanaDiscoverPage {
  readonly page: Page;
  readonly defaultUrl: string =
    process.env.KIBANA_DISCOVER_URL ||
    "https://orgew-kibana-dev.postpay.vn/app/discover#/?_g=(filters:!(),refreshInterval:(pause:!t,value:0),time:(from:now-15m,to:now))&_a=(columns:!('@timestamp',message),filters:!(),index:'8ec4e4b9-6c95-44cd-a74e-ac6bf84e63f7',interval:auto,query:(language:kuery,query:RESPONSE),sort:!(!('@timestamp',desc)))";

  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;

  readonly searchInput: Locator;
  readonly refreshButton: Locator;

  constructor(page: Page) {
    this.page = page;

    // Login Form Locators
    this.usernameInput = page.locator('[data-test-subj="loginUsername"], input[name="username"]').first();
    this.passwordInput = page.locator('[data-test-subj="loginPassword"], input[name="password"]').first();
    this.loginButton = page.locator('[data-test-subj="loginSubmit"], button[type="submit"]').first();

    // Discover Page Locators
    this.searchInput = page.locator('[data-test-subj="queryInput"], textarea[placeholder*="Search"], input[placeholder*="Search"]').first();
    this.refreshButton = page.locator('[data-test-subj="querySubmitButton"], button:has-text("Refresh")').first();
  }

  /**
   * Tự động đăng nhập vào Kibana
   */
  async login(
    username: string = process.env.KIBANA_USERNAME || '',
    password: string = process.env.KIBANA_PASSWORD || ''
  ) {
    if (!username || !password) {
      throw new Error('Thiếu biến môi trường KIBANA_USERNAME hoặc KIBANA_PASSWORD (cấu hình trong .env hoặc GitHub Secrets)');
    }
    console.log(`[Kibana] Đang tự động điền tài khoản: ${username}`);
    await this.usernameInput.waitFor({ state: 'visible', timeout: 15000 });
    await this.usernameInput.fill(username);

    console.log(`[Kibana] Đang tự động điền mật khẩu...`);
    await this.passwordInput.fill(password);

    console.log(`[Kibana] Nhấn nút Đăng nhập (Log in)...`);
    await this.loginButton.click();

    // Chờ quá trình đăng nhập hoàn tất và URL rời khỏi trang login
    await this.page.waitForURL((url) => !url.toString().includes('/login'), { timeout: 30000 });
    console.log(`[Kibana] Đăng nhập thành công! Trang hiện tại: ${this.page.url()}`);
  }

  /**
   * Điều hướng vào trang Discover của cob-105 (Tự động đăng nhập nếu cần)
   */
  async gotoDiscover(url?: string) {
    const targetUrl = url || this.defaultUrl;
    console.log(`[Kibana] Đang truy cập Discover: ${targetUrl}`);
    await this.page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 45000 });

    // Kiểm tra nếu hệ thống chuyển hướng về trang Login
    if (this.page.url().includes('/login') || (await this.usernameInput.isVisible({ timeout: 4000 }).catch(() => false))) {
      console.log('[Kibana] Phát hiện màn hình đăng nhập. Bắt đầu tự động đăng nhập...');
      await this.login();

      // Sau khi đăng nhập xong, nếu chưa ở Discover thì chuyển tiếp vào Discover
      if (!this.page.url().includes('/app/discover')) {
        console.log(`[Kibana] Chuyển tiếp tới trang Discover sau đăng nhập...`);
        await this.page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 45000 });
      }
    }

    // Chờ giao diện Discover load
    await this.page.waitForTimeout(3000);
  }

  /**
   * Nhập query và nhấn Refresh
   */
  async searchAndRefresh(query: string = 'RESPONSE') {
    try {
      if (await this.searchInput.isVisible({ timeout: 5000 })) {
        console.log(`[Kibana] Nhập từ khóa tìm kiếm: "${query}"`);
        await this.searchInput.fill(query);
      }
    } catch {
      // Bỏ qua nếu thanh tìm kiếm chưa sẵn sàng
    }

    if (await this.refreshButton.isVisible({ timeout: 5000 })) {
      console.log('[Kibana] Nhấn nút Refresh để cập nhật log mới nhất...');
      await this.refreshButton.click();
      await this.page.waitForTimeout(2000);
    }
  }

  /**
   * Lấy bản ghi RESPONSE body mới nhất trong log
   */
  async getLatestResponseBody(timeoutMs: number = 20000): Promise<KibanaLogData> {
    const logLocator = this.page.locator('text=AppRequestLoggerFilter').first();
    await logLocator.waitFor({ state: 'visible', timeout: timeoutMs });

    const fullRowText = await logLocator
      .locator('xpath=ancestor::tr | xpath=ancestor::div[contains(@class, "euiTableRow")]')
      .first()
      .innerText()
      .catch(async () => {
        return (await logLocator.innerText()) || '';
      });

    console.log('[Kibana] Dòng log mới nhất bắt được:', fullRowText);

    const jsonMatch =
      fullRowText.match(/RESPONSE\s+body:\s*(\{[^}]+\})/i) ||
      fullRowText.match(/(\{["']code["']\s*:\s*["'][^"']+["'].*?\})/i);

    if (jsonMatch && jsonMatch[1]) {
      try {
        const parsed = JSON.parse(jsonMatch[1]);
        return {
          rawMessage: fullRowText,
          code: parsed.code,
          message: parsed.message,
          body: parsed.body,
        };
      } catch (e) {
        console.error('[Kibana] Lỗi parse JSON log:', e);
      }
    }

    return {
      rawMessage: fullRowText,
    };
  }
}
