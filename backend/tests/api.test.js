const request = require('supertest'); const app = require('../server');
test('health endpoint returns status', async () => { const response = await request(app).get('/api/health'); expect(response.status).toBe(200); expect(response.body.status).toBe('ok'); });
test('analysis endpoint rejects empty uploads', async () => { const response = await request(app).post('/api/analyze'); expect(response.status).toBe(400); });
