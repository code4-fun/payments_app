import request from 'supertest';

let app: any;

beforeAll(async () => {
  const imported = await import('../../../app');
  app = imported.app;
});

describe('GET /api/billing/payments/return', () => {

  it('returns html page', async () => {
    const response = await request(app)
      .get('/api/billing/payments/return')
      .expect(200);

    expect(response.text).toContain('Платеж обрабатывается');
    expect(response.text).toContain('<html>');
  });

});
