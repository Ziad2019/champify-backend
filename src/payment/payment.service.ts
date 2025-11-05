import { BadRequestException, Injectable } from '@nestjs/common';
import axios from 'axios';
import * as crypto from 'crypto';

@Injectable()
export class PaymentService {
  private readonly base =
    process.env.PAYMOB_BASE || 'https://accept.paymob.com/api';
  private readonly apiKey = process.env.PAYMOB_API_KEY!;
  private readonly iframeId = process.env.PAYMOB_IFRAME_ID!;
  private readonly cardIntegrationId = Number(
    process.env.PAYMOB_CARD_INTEGRATION_ID ||
      process.env.PAYMOB_INTEGRATION_ID ||
      0,
  );
  private readonly hmacSecret = process.env.PAYMOB_HMAC_SECRET!;

  constructor() {
    if (!this.cardIntegrationId) {
      throw new Error(
        'PAYMOB_CARD_INTEGRATION_ID or PAYMOB_INTEGRATION_ID must be set',
      );
    }
  }

  private async authToken(): Promise<string> {
    const { data } = await axios.post(`${this.base}/auth/tokens`, {
      api_key: this.apiKey,
    });
    return data.token;
  }

  async createOrder(
    amountCents: number,
    currency: string,
    merchantOrderId: string,
  ) {
    const token = await this.authToken();
    const { data } = await axios.post(`${this.base}/ecommerce/orders`, {
      auth_token: token,
      delivery_needed: false,
      amount_cents: amountCents,
      currency,
      merchant_order_id: merchantOrderId,
      items: [],
    });
    return { token, order: data };
  }

  async createPaymentKey(params: {
    token: string;
    orderId: number;
    amountCents: number;
    currency: string;
    billing: {
      email: string;
      name: string;
      phone?: string;
      street?: string;
      city?: string;
      country?: string;
    };
  }) {
    const { token, orderId, amountCents, currency, billing } = params;
    const { data } = await axios.post(`${this.base}/acceptance/payment_keys`, {
      auth_token: token,
      amount_cents: amountCents,
      currency,
      order_id: orderId,
      billing_data: {
        apartment: 'NA',
        email: billing.email,
        floor: 'NA',
        first_name: billing.name,
        street: billing.street || 'NA',
        building: 'NA',
        phone_number: billing.phone || 'NA',
        shipping_method: 'NA',
        postal_code: 'NA',
        city: billing.city || 'NA',
        country: billing.country || 'EG',
        last_name: '.',
        state: 'NA',
      },
      integration_id: this.cardIntegrationId,
      lock_order_when_paid: true,
    });
    return data.token as string;
  }

  buildIframeUrl(paymentKey: string) {
    console.log('iframeId', this.iframeId);
    return `https://accept.paymob.com/api/acceptance/iframes/${this.iframeId}?payment_token=${paymentKey}`;
  }

  verifyHmac(payload: any): boolean {
    const fields = [
      'amount_cents',
      'created_at',
      'currency',
      'error_occured',
      'has_parent_transaction',
      'id',
      'integration_id',
      'is_3d_secure',
      'is_auth',
      'is_capture',
      'is_refunded',
      'is_standalone_payment',
      'is_voided',
      'order.id',
      'owner',
      'pending',
      'source_data.pan',
      'source_data.sub_type',
      'source_data.type',
      'success',
    ];

    const v = (path: string) =>
      path.split('.').reduce((acc: any, k) => acc?.[k], payload) ?? '';
    const message = fields.map(v).join('');
    const digest = crypto
      .createHmac('sha512', this.hmacSecret)
      .update(message)
      .digest('hex');
    return digest === payload?.hmac;
  }

  async createCheckoutUrl(payload: any): Promise<string> {
    const amount = Number(payload?.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new BadRequestException(
        'amount must be a positive number in cents',
      );
    }

    const billing = payload?.billing_data || {};
    const requiredBilling = ['first_name', 'last_name', 'phone_number'];
    const missing = requiredBilling.filter((k) => !billing?.[k]);
    if (missing.length) {
      throw new BadRequestException(
        `billing_data missing required: ${missing.join(', ')}`,
      );
    }

    const currency = String(payload?.currency || 'EGP').toUpperCase();
    const merchantOrderId = payload?.special_reference || `order-${Date.now()}`;

    try {
      const { token, order } = await this.createOrder(
        amount,
        currency,
        merchantOrderId,
      );
      const paymentKey = await this.createPaymentKey({
        token,
        orderId: order.id,
        amountCents: amount,
        currency,
        billing: {
          email: billing.email || 'customer@example.com',
          name: `${billing.first_name} ${billing.last_name}`,
          phone: billing.phone_number,
          street: billing.street,
          city: billing.city,
          country: billing.country,
        },
      });
      return this.buildIframeUrl(paymentKey);
    } catch (error: any) {
      const status = error?.response?.status;
      const data = error?.response?.data;
      const msg = error?.message || 'Paymob request failed';
      throw new BadRequestException(
        `Failed to create payment: ${msg}${status ? ` (status ${status})` : ''}${data ? ` - ${JSON.stringify(data)}` : ''}`,
      );
    }
  }
}
