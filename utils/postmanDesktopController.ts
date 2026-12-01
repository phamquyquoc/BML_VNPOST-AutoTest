import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { Cob105EndpointType } from './apiClient';

export class PostmanDesktopController {
  private scriptPath: string;
  private tempBodyPath: string;
  public readonly postmanReportDir: string;
  public readonly kibanaReportDir: string;

  constructor() {
    const rootDir = path.resolve(__dirname, '..');
    this.scriptPath = path.join(rootDir, 'scripts', 'trigger-postman-desktop.ps1');
    this.tempBodyPath = path.join(rootDir, 'scripts', 'temp-body.json');
    this.postmanReportDir = path.join(rootDir, 'playwright-report', 'PostMan');
    this.kibanaReportDir = path.join(rootDir, 'playwright-report', 'KIBANA');
    this.ensureReportDirs();
  }

  public ensureReportDirs(): void {
    fs.mkdirSync(this.postmanReportDir, { recursive: true });
    fs.mkdirSync(this.kibanaReportDir, { recursive: true });
  }

  public getPostmanScreenshotPath(testId: string): string {
    this.ensureReportDirs();
    return path.join(this.postmanReportDir, `${testId}.png`);
  }

  public getKibanaScreenshotPath(testId: string): string {
    this.ensureReportDirs();
    return path.join(this.kibanaReportDir, `${testId}.png`);
  }

  /**
   * Kích hoạt Postman Desktop, chuyển tới đúng tab ('inquiry' hoặc 'payment'),
   * thay đổi Body, nhấn Send (Ctrl + Enter) và chụp ảnh lưu vào playwright-report/PostMan
   */
  public triggerSendOnDesktop(
    body?: any,
    options?: {
      targetTab?: Cob105EndpointType;
      testId?: string;
    }
  ): string | undefined {
    // Bỏ qua điều khiển Postman Desktop trên môi trường CI hoặc hệ điều hành không phải Windows
    if (process.env.CI || process.platform !== 'win32') {
      console.log('[Postman Desktop] Bỏ qua trên môi trường CI/non-Windows.');
      return undefined;
    }

    try {
      this.ensureReportDirs();

      if (body) {
        fs.writeFileSync(this.tempBodyPath, JSON.stringify(body, null, 2), 'utf-8');
      }

      const targetTab = options?.targetTab || 'payment';
      const screenshotPath = options?.testId ? this.getPostmanScreenshotPath(options.testId) : '';

      console.log(`[Postman Desktop] Đang kết nối cửa sổ Postman (Tab: ${targetTab})...`);
      const cmd = `powershell -ExecutionPolicy Bypass -File "${this.scriptPath}" -bodyFilePath "${this.tempBodyPath}" -targetTab "${targetTab}" -screenshotPath "${screenshotPath}"`;
      const output = execSync(cmd, { encoding: 'utf-8' });
      console.log(output.trim());

      return screenshotPath && fs.existsSync(screenshotPath) ? screenshotPath : undefined;
    } catch (error: any) {
      console.warn('[Postman Desktop] Lỗi điều khiển Postman Desktop:', error.message);
      return undefined;
    }
  }
}
