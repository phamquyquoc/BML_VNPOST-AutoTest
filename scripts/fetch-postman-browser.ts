import { chromium } from 'playwright';
import * as fs from 'fs';

async function fetchCollection() {
  const url =
    'https://joint-operations-geologist-89156624-s-team.postman.co/workspace/My-Workspace~49ded1c9-46cb-46a9-810d-25053d48060f/collection/40467186-27d41768-8f46-4af2-8da2-ea390fcc9293?action=share&source=copy-link&creator=40467186';

  console.log('Launching browser to check Postman collection share link...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  let capturedInquiryUrl: any = null;
  let collectionData: any = null;

  page.on('response', async (response) => {
    const resUrl = response.url();
    if (resUrl.includes('/collections/') || resUrl.includes('collection') || resUrl.includes('entity')) {
      try {
        const json = await response.json();
        if (json?.collection || json?.data?.collection || json?.item) {
          console.log('[Network] Bắt được dữ liệu Collection từ API Postman!');
          collectionData = json.collection || json.data?.collection || json;
          fs.writeFileSync('scripts/shared_collection_online.json', JSON.stringify(collectionData, null, 2), 'utf-8');
        }
      } catch {}
    }
  });

  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    console.log('Page loaded. Waiting for network idle...');
    await page.waitForTimeout(6000);

    const pageTitle = await page.title();
    console.log('Page title:', pageTitle);

    // Tìm URL trong trang
    const textContent = await page.content();
    fs.writeFileSync('scripts/postman_rendered.html', textContent, 'utf-8');

    // Tìm tất cả các link hoặc text chứa inquiry
    const inqTexts = await page.locator('text=inquiry').allInnerTexts();
    console.log('Inquiry texts found:', inqTexts);

    // Tìm input hoặc span chứa URL
    const urls = await page.$$eval('input, span, div, a', (elements) => {
      const results: string[] = [];
      elements.forEach((el) => {
        const val = (el as HTMLInputElement).value || el.textContent || '';
        if (val.includes('/inquiry') || (val.includes('http') && val.includes('inquiry'))) {
          results.push(val.trim());
        }
      });
      return Array.from(new Set(results));
    });

    console.log('Found inquiry URLs in page DOM:', urls);
  } catch (e: any) {
    console.error('Error in Playwright:', e.message);
  } finally {
    await browser.close();
  }
}

fetchCollection();
