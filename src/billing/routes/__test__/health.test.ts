import request from 'supertest';

let app: any;

beforeAll(async () => {
  const imported = await import('../../../app');
  app = imported.app;
});

describe('500 error handling', () => {
  it('returns 500 when unexpected error is thrown', async () => {
    const response = await request(app)
      .get('/health?crash=true')
      .expect(500);

    expect(response.body.errors[0].message).toEqual(
      'Internal server error'
    );
  });
});
