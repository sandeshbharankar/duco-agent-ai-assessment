const request = require('supertest');
const app = require('../server');

test('health endpoint returns HTTP 200 and a status field', async () => {
  const response = await request(app).get('/api/health');

  expect(response.status).toBe(200);
  expect(response.body).toHaveProperty('status', 'ok');
});

test('unknown API route returns HTTP 404 with a safe error', async () => {
  const response = await request(app).get('/api/not-a-route');

  expect(response.status).toBe(404);
  expect(response.body).toEqual({ error: 'Not found' });
  expect(response.body).not.toHaveProperty('stack');
});

test('analysis endpoint rejects empty uploads', async () => {
  const response = await request(app).post('/api/analyze');

  expect(response.status).toBe(400);
});
