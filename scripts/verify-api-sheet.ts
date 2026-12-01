import * as dotenv from 'dotenv';
import * as path from 'path';
import { Cob105ApiClient } from '../utils/apiClient';
import { inquiryTestCases, paymentTestCases, ErrorTestCase } from '../test-data/errorTestCases';

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

async function runSuite(title: string, cases: ErrorTestCase[], apiClient: Cob105ApiClient) {
  console.log('========================================================================');
  console.log(`🚀 ${title}`);
  console.log('========================================================================\n');

  let passedCount = 0;
  let failedCount = 0;

  for (const tc of cases) {
    process.stdout.write(`[STT ${tc.stt}] ${tc.caseName} ... `);
    try {
      const res = await apiClient.sendRequest(tc.endpointType, tc.requestOptions);
      const isCodeMatch = res.data?.code === tc.expectedErrorCode;
      const isMsgMatch = res.data?.message === tc.expectedErrorMsg;

      if (isCodeMatch && isMsgMatch) {
        console.log(`✅ PASS`);
        console.log(`   Expected: [${tc.expectedErrorCode}] ${tc.expectedErrorMsg}`);
        console.log(`   Actual:   [${res.data?.code}] ${res.data?.message}\n`);
        passedCount++;
      } else {
        console.log(`❌ FAIL`);
        console.log(`   Expected: [${tc.expectedErrorCode}] ${tc.expectedErrorMsg}`);
        console.log(`   Actual:   [${res.data?.code}] ${res.data?.message}\n`);
        failedCount++;
      }
    } catch (err: any) {
      console.log(`❌ ERROR: ${err.message}\n`);
      failedCount++;
    }
  }

  console.log(`📊 KẾT QUẢ ${title}: ${passedCount} PASS / ${failedCount} FAIL (Tổng ${cases.length} kịch bản)\n`);
  return { passedCount, failedCount };
}

async function runDirectCheck() {
  const apiClient = new Cob105ApiClient();

  const inqResult = await runSuite(
    '1.1 KIỂM THỬ HÀM TRUY VẤN (INQUIRY - /merchant/v1/inquiry)',
    inquiryTestCases,
    apiClient
  );

  const payResult = await runSuite(
    '1.2 KIỂM THỬ HÀM THANH TOÁN (PAYMENT - /merchant/v1/payment)',
    paymentTestCases,
    apiClient
  );

  const totalFailed = inqResult.failedCount + payResult.failedCount;
  console.log('========================================================================');
  console.log(
    `🏆 TỔNG KẾT TOÀN BỘ: ${inqResult.passedCount + payResult.passedCount} PASS / ${totalFailed} FAIL`
  );
  console.log('========================================================================');

  if (totalFailed > 0) {
    process.exit(1);
  }
}

runDirectCheck();
