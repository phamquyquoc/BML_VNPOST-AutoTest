import { Cob105EndpointType, Cob105RequestOptions } from '@utils/apiClient';

export interface ErrorTestCase {
  id: string;
  stt: number;
  endpointType: Cob105EndpointType;
  caseName: string;
  expectedErrorCode: string;
  expectedErrorMsg: string;
  requestOptions: Cob105RequestOptions;
}

/**
 * 1.1 EPAY - VẤN TIN / TRUY VẤN (NƯỚC) - Endpoint: POST /merchant/v1/inquiry
 */
export const inquiryTestCases: ErrorTestCase[] = [
  {
    id: 'INQ_MC_86_TOKEN_EXPIRED',
    stt: 13,
    endpointType: 'inquiry',
    caseName: '[Truy vấn] Check token của merchant hết hạn',
    expectedErrorCode: 'MC-86',
    expectedErrorMsg: 'Token đã hết hạn',
    requestOptions: {
      useFreshToken: false,
      bodyOverride: {},
    },
  },
  {
    id: 'INQ_MC_85_TOKEN_INVALID',
    stt: 14,
    endpointType: 'inquiry',
    caseName: '[Truy vấn] Check token của merchant không hợp lệ',
    expectedErrorCode: 'MC-85',
    expectedErrorMsg: 'Xác thực không hợp lệ',
    requestOptions: {
      useFreshToken: false,
      bodyOverride: {
        token: 'eyJhbGciOiJIUzI1NiJ9.INVALID_INQUIRY_TOKEN_123',
      },
    },
  },
  {
    id: 'INQ_MC_85_TOKEN_EMPTY',
    stt: 15,
    endpointType: 'inquiry',
    caseName: '[Truy vấn] Check token của merchant để trống',
    expectedErrorCode: 'MC-85',
    expectedErrorMsg: 'Xác thực không hợp lệ',
    requestOptions: {
      useFreshToken: false,
      bodyOverride: {
        token: '',
      },
    },
  },
  {
    id: 'INQ_MC_07_SIGNATURE_INVALID',
    stt: 16,
    endpointType: 'inquiry',
    caseName: '[Truy vấn] Check signature của merchant không hợp lệ',
    expectedErrorCode: 'MC-07',
    expectedErrorMsg: 'Chữ ký không chính xác',
    requestOptions: {
      useFreshToken: true,
      headersOverride: {
        Signature: 'INVALID_SIGNATURE_INQUIRY_XYZ==',
      },
    },
  },
  {
    id: 'INQ_MC_07_SIGNATURE_MISSING',
    stt: 17,
    endpointType: 'inquiry',
    caseName: '[Truy vấn] VNPD kiểm tra merchant truyền thiếu chữ ký số',
    expectedErrorCode: 'MC-07',
    expectedErrorMsg: 'Chữ ký không chính xác',
    requestOptions: {
      useFreshToken: true,
      deleteHeaders: ['Signature'],
    },
  },
  {
    id: 'INQ_MC_62_SERVICE_CODE_INVALID',
    stt: 18,
    endpointType: 'inquiry',
    caseName: '[Truy vấn] VNPD kiểm tra Merchant truyền sai thông tin dịch vụ (ServiceCode)',
    expectedErrorCode: 'MC-62',
    expectedErrorMsg: 'Dịch vụ không được cấu hình cho merchant',
    requestOptions: {
      useFreshToken: true,
      headersOverride: {
        ServiceCode: 'INVALID_SERVICE',
      },
    },
  },
  {
    id: 'INQ_MC_63_MERCHANT_INVALID',
    stt: 19,
    endpointType: 'inquiry',
    caseName: '[Truy vấn] VNPD kiểm tra thông tin merchant không tồn tại/không hoạt động (MerchantCode)',
    expectedErrorCode: 'MC-63',
    expectedErrorMsg: 'Merchant không tồn tại hoặc không hoạt động',
    requestOptions: {
      useFreshToken: true,
      headersOverride: {
        MerchantCode: 'INVALID_MERCHANT',
      },
    },
  },
  {
    id: 'INQ_MC_71_TIMESTAMP_INVALID',
    stt: 20,
    endpointType: 'inquiry',
    caseName: '[Truy vấn] VNPD kiểm tra merchant truyền sai/thiếu Timestamp',
    expectedErrorCode: 'MC-71',
    expectedErrorMsg: 'Timestamp không hợp lệ',
    requestOptions: {
      useFreshToken: true,
      headersOverride: {
        TimeStamp: '2026-99-99 99:99:99',
      },
    },
  },
  {
    id: 'INQ_MC_17_CONTRACT_MISSING',
    stt: 21,
    endpointType: 'inquiry',
    caseName: '[Truy vấn] VNPD kiểm tra Merchant truyền thiếu thông tin hợp đồng (contractNo)',
    expectedErrorCode: 'MC-17',
    expectedErrorMsg: 'Mã hợp đồng là bắt buộc',
    requestOptions: {
      useFreshToken: true,
      deleteBodyKeys: ['contractNo'],
    },
  },
  {
    id: 'INQ_MC_14_FINANCIAL_MISSING',
    stt: 22,
    endpointType: 'inquiry',
    caseName: '[Truy vấn] VNPD kiểm tra Merchant truyền thiếu mã đơn vị tài chính (financialCode)',
    expectedErrorCode: 'MC-14',
    expectedErrorMsg: 'Mã đơn vị tài chính là bắt buộc',
    requestOptions: {
      useFreshToken: true,
      deleteBodyKeys: ['financialCode'],
    },
  },
  {
    id: 'INQ_MC_15_REQUEST_ID_MISSING',
    stt: 23,
    endpointType: 'inquiry',
    caseName: '[Truy vấn] VNPD kiểm tra Merchant truyền thiếu mã yêu cầu (requestId)',
    expectedErrorCode: 'MC-15',
    expectedErrorMsg: 'Mã yêu cầu là bắt buộc',
    requestOptions: {
      useFreshToken: true,
      deleteBodyKeys: ['requestId'],
    },
  },
  {
    id: 'INQ_MC_03_FINANCIAL_MISMATCH',
    stt: 24,
    endpointType: 'inquiry',
    caseName: '[Truy vấn] VNPD kiểm tra Merchant truyền financialCode tại body khác với ServiceCode tại header',
    expectedErrorCode: 'MC-03',
    expectedErrorMsg: 'Lỗi trong quá trình xử lý của VNPD',
    requestOptions: {
      useFreshToken: true,
      bodyOverride: {
        financialCode: 'OTHER_FIN_CODE',
      },
    },
  },
];

/**
 * 1.2 EPAY - THANH TOÁN (NƯỚC) - Endpoint: POST /merchant/v1/payment
 */
export const paymentTestCases: ErrorTestCase[] = [
  {
    id: 'PAY_MC_86_TOKEN_EXPIRED',
    stt: 11,
    endpointType: 'payment',
    caseName: '[Thanh toán] Check token của merchant hết hạn',
    expectedErrorCode: 'MC-86',
    expectedErrorMsg: 'Token đã hết hạn',
    requestOptions: {
      useFreshToken: false,
      bodyOverride: {},
    },
  },
  {
    id: 'PAY_MC_85_TOKEN_INVALID',
    stt: 12,
    endpointType: 'payment',
    caseName: '[Thanh toán] Check token của merchant không hợp lệ',
    expectedErrorCode: 'MC-85',
    expectedErrorMsg: 'Xác thực không hợp lệ',
    requestOptions: {
      useFreshToken: false,
      bodyOverride: {
        token: 'eyJhbGciOiJIUzI1NiJ9.INVALID_TOKEN_RANDOM_STRING_123',
      },
    },
  },
  {
    id: 'PAY_MC_85_TOKEN_EMPTY',
    stt: 13,
    endpointType: 'payment',
    caseName: '[Thanh toán] Check token của merchant để trống',
    expectedErrorCode: 'MC-85',
    expectedErrorMsg: 'Xác thực không hợp lệ',
    requestOptions: {
      useFreshToken: false,
      bodyOverride: {
        token: '',
      },
    },
  },
  {
    id: 'PAY_MC_14_FINANCIAL_MISSING',
    stt: 16,
    endpointType: 'payment',
    caseName: '[Thanh toán] VNPD kiểm tra Merchant truyền thiếu mã đơn vị tài chính (financialCode)',
    expectedErrorCode: 'MC-14',
    expectedErrorMsg: 'Mã đơn vị tài chính là bắt buộc',
    requestOptions: {
      useFreshToken: true,
      deleteBodyKeys: ['financialCode'],
    },
  },
  {
    id: 'PAY_MC_15_REQUEST_ID_MISSING',
    stt: 17,
    endpointType: 'payment',
    caseName: '[Thanh toán] VNPD kiểm tra Merchant truyền thiếu mã yêu cầu (requestId)',
    expectedErrorCode: 'MC-15',
    expectedErrorMsg: 'Mã yêu cầu là bắt buộc',
    requestOptions: {
      useFreshToken: true,
      deleteBodyKeys: ['requestId'],
    },
  },
  {
    id: 'PAY_MC_67_TRANSACTION_INVALID',
    stt: 19,
    endpointType: 'payment',
    caseName: '[Thanh toán] Mã giao dịch không hợp lệ',
    expectedErrorCode: 'MC-67',
    expectedErrorMsg: 'Mã giao dịch không hợp lệ',
    requestOptions: {
      useFreshToken: true,
      bodyOverride: {
        referenceId: 'INVALID_REF_ID',
      },
    },
  },
];

export const errorTestCases: ErrorTestCase[] = paymentTestCases;
