import { chromium } from 'playwright';

async function testAuth() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ ignoreHTTPSErrors: true });
  const page = await context.newPage();

  console.log('1. Navigating to login...');
  await page.goto('https://orgew-kibana-dev.postpay.vn/login', { timeout: 30000, waitUntil: 'domcontentloaded' });

  console.log('2. Filling credentials...');
  await page.locator('[data-test-subj="loginUsername"]').fill('vnpd_thuongvt');
  await page.locator('[data-test-subj="loginPassword"]').fill('A@123456');

  console.log('3. Clicking Log in...');
  await page.locator('[data-test-subj="loginSubmit"]').click();

  await page.waitForTimeout(6000);
  console.log('4. URL after login:', page.url());

  const title = await page.title();
  console.log('5. Page Title:', title);

  // Thử điều hướng vào Discover
  const discoverUrl = "https://orgew-kibana-dev.postpay.vn/app/discover#/?_g=(filters:!(),refreshInterval:(pause:!t,value:0),time:(from:now-15m,to:now))&_a=(columns:!('@timestamp',message),filters:!(),index:'8ec4e4b9-6c95-44cd-a74e-ac6bf84e63f7',interval:auto,query:(language:kuery,query:RESPONSE),sort:!(!('@timestamp',desc)))";
  console.log('6. Navigating to Discover URL...');
  await page.goto(discoverUrl, { timeout: 45000, waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(5000);
  console.log('7. Final URL:', page.url());

  const hasDocTable = await page.locator('[data-test-subj="docTable"], .euiDataGrid, [data-test-subj="docTableRow"]').count();
  console.log('8. DocTable elements found:', hasDocTable);

  await browser.close();
}

testAuth().catch(e => console.error(e));

