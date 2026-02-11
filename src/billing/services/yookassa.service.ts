import axios from 'axios';

const YOOKASSA_API = 'https://api.yookassa.ru/v3/payments';

interface CreateYooPaymentParams {
  amount: number;
  currency: string;
  paymentId: number;
  plan: string;
}

export class YooKassaService {
  static async createPayment(params: CreateYooPaymentParams) {
    const response = await axios.post(
      YOOKASSA_API,
      {
        amount: {
          value: (params.amount / 100).toFixed(2),
          currency: params.currency,
        },
        capture: true,
        confirmation: {
          type: 'redirect',
          return_url: process.env.YOOKASSA_RETURN_URL,
        },
        metadata: {
          paymentId: params.paymentId,
          plan: params.plan,
        },
        description: `Payment #${params.paymentId}`,
      },
      {
        headers: {
          'Idempotence-Key': String(params.paymentId),
          'Content-Type': 'application/json',
        },
        auth: {
          username: process.env.YOOKASSA_SHOP_ID!,
          password: process.env.YOOKASSA_SECRET_KEY!,
        },
      }
    );

    return response.data;
  }

  static async getPayment(paymentId: string) {
    const response = await axios.get(
      `${YOOKASSA_API}/${paymentId}`,
      {
        auth: {
          username: process.env.YOOKASSA_SHOP_ID!,
          password: process.env.YOOKASSA_SECRET_KEY!,
        },
      }
    );

    return response.data;
  }
}
