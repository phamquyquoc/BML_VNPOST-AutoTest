import axios, { AxiosResponse } from 'axios';
import * as fs from 'fs';
import * as path from 'path';

export type Cob105EndpointType = 'inquiry' | 'payment';

export interface Cob105RequestOptions {
  headersOverride?: Record<string, string>;
  bodyOverride?: Record<string, any>;
  deleteHeaders?: string[];
  deleteBodyKeys?: string[];
  useFreshToken?: boolean; // Tự động lấy token mới hợp lệ trước khi gọi
}

export interface Cob105Response {
  code: string;
  message: string;
  body: any;
}

interface EndpointTemplate {
  url: string;
  headers: Record<string, string>;
  body: Record<string, any>;
}

export class Cob105ApiClient {
  private collectionData: any;
  private loginUrl: string = process.env.API_LOGIN_URL || 'http://172.18.30.45:8806/mc-account/auth/login';
  private templates: Record<Cob105EndpointType, EndpointTemplate> = {
    inquiry: {
      url: process.env.API_INQUIRY_URL || 'http://172.18.30.45:6105/merchant/v1/inquiry',
      headers: {},
      body: {},
    },
    payment: {
      url: process.env.API_PAYMENT_URL || 'http://172.18.30.45:6105/merchant/v1/payment',
      headers: {},
      body: {},
    },
  };
  private cachedFreshToken: string | null = null;

  constructor() {
    this.loadPostmanCollection();
  }

  private loadPostmanCollection() {
    const rootDir = path.resolve(__dirname, '..');
    const files = fs.readdirSync(rootDir);
    const postmanFile = files.find(f => f.includes('postman') && f.endsWith('.json'));

    if (!postmanFile) {
      throw new Error('Không tìm thấy file Postman Collection JSON trong thư mục ' + rootDir);
    }

    const raw = fs.readFileSync(path.join(rootDir, postmanFile), 'utf-8');
    this.collectionData = JSON.parse(raw);

    this.extractTemplate('inquiry');
    this.extractTemplate('payment');
  }

  private extractTemplate(endpointName: Cob105EndpointType) {
    const item = this.collectionData.item?.find((i: any) => i.name === endpointName);
    if (!item) {
      return;
    }

    const template = this.templates[endpointName];
    const envUrl = endpointName === 'inquiry' ? process.env.API_INQUIRY_URL : process.env.API_PAYMENT_URL;
    template.url = envUrl || item.request?.url?.raw || template.url;

    if (Array.isArray(item.request?.header)) {
      for (const h of item.request.header) {
        template.headers[h.key] = h.value;
      }
    }

    if (item.request?.body?.raw) {
      try {
        template.body = JSON.parse(item.request.body.raw);
      } catch {
        template.body = {};
      }
    }
  }

  /**
   * Lấy token mới từ API login
   */
  public async getFreshToken(): Promise<string> {
    if (this.cachedFreshToken) {
      return this.cachedFreshToken;
    }

    const username = process.env.API_USERNAME;
    const password = process.env.API_PASSWORD;
    if (!username || !password) {
      throw new Error('Thiếu biến môi trường API_USERNAME hoặc API_PASSWORD (cấu hình trong .env hoặc GitHub Secrets)');
    }

    const res = await axios.post(
      this.loginUrl,
      {
        username,
        password,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          accept: '*/*',
        },
        timeout: 10000,
        validateStatus: () => true,
      }
    );

    if (res.data?.body?.accessToken) {
      this.cachedFreshToken = res.data.body.accessToken;
      return this.cachedFreshToken!;
    }

    throw new Error('Không lấy được token mới: ' + JSON.stringify(res.data));
  }

  /**
   * Gửi request theo loại hàm ('inquiry' hoặc 'payment')
   */
  public async sendRequest(
    endpointType: Cob105EndpointType,
    options: Cob105RequestOptions = {}
  ): Promise<{
    status: number;
    data: Cob105Response;
    sentHeaders: Record<string, string>;
    sentBody: Record<string, any>;
  }> {
    const template = this.templates[endpointType];
    const headers = { ...template.headers, ...(options.headersOverride || {}) };

    if (options.deleteHeaders) {
      for (const key of options.deleteHeaders) {
        delete headers[key];
        const found = Object.keys(headers).find(k => k.toLowerCase() === key.toLowerCase());
        if (found) delete headers[found];
      }
    }

    const body = JSON.parse(JSON.stringify(template.body));

    if (options.useFreshToken) {
      const token = await this.getFreshToken();
      body.token = token;
    }

    if (options.bodyOverride) {
      Object.assign(body, options.bodyOverride);
    }

    if (options.deleteBodyKeys) {
      for (const key of options.deleteBodyKeys) {
        delete body[key];
      }
    }

    const response: AxiosResponse<Cob105Response> = await axios.post(template.url, body, {
      headers,
      validateStatus: () => true,
      timeout: 35000,
    });

    return {
      status: response.status,
      data: response.data,
      sentHeaders: headers,
      sentBody: body,
    };
  }

  public async sendInquiry(options: Cob105RequestOptions = {}) {
    return this.sendRequest('inquiry', options);
  }

  public async sendPayment(options: Cob105RequestOptions = {}) {
    return this.sendRequest('payment', options);
  }
}
