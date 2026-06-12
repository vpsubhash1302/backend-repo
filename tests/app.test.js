const request = require('supertest');
const app     = require('../src/app');

describe('Health check', () => {
  it('GET /api/health → 200', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('Menu API', () => {
  it('GET /api/menu → returns array', async () => {
    const res = await request(app).get('/api/menu');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('GET /api/menu?category=Pasta → only Pasta items', async () => {
    const res = await request(app).get('/api/menu?category=Pasta');
    expect(res.statusCode).toBe(200);
    res.body.forEach(item => expect(item.category).toBe('Pasta'));
  });

  it('GET /api/menu?featured=true → only featured items', async () => {
    const res = await request(app).get('/api/menu?featured=true');
    expect(res.statusCode).toBe(200);
    res.body.forEach(item => expect(item.featured).toBe(true));
  });

  it('GET /api/menu/:id → returns single item', async () => {
    const res = await request(app).get('/api/menu/1');
    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(1);
  });

  it('GET /api/menu/999 → 404', async () => {
    const res = await request(app).get('/api/menu/999');
    expect(res.statusCode).toBe(404);
  });
});

describe('Reservations API', () => {
  const valid = {
    name: 'Maria Rossi', email: 'maria@test.com',
    date: '2026-12-25',  time: '19:00', guests: 2,
  };

  it('POST /api/reservations → 201 with id', async () => {
    const res = await request(app).post('/api/reservations').send(valid);
    expect(res.statusCode).toBe(201);
    expect(res.body.reservation.id).toBeDefined();
    expect(res.body.reservation.status).toBe('confirmed');
  });

  it('POST /api/reservations missing name → 422', async () => {
    const res = await request(app)
      .post('/api/reservations')
      .send({ ...valid, name: '' });
    expect(res.statusCode).toBe(422);
  });

  it('POST /api/reservations bad email → 422', async () => {
    const res = await request(app)
      .post('/api/reservations')
      .send({ ...valid, email: 'not-an-email' });
    expect(res.statusCode).toBe(422);
  });

  it('DELETE /api/reservations/:id → cancels reservation', async () => {
    const post = await request(app).post('/api/reservations').send(valid);
    const { id } = post.body.reservation;
    const del = await request(app).delete(`/api/reservations/${id}`);
    expect(del.statusCode).toBe(200);
    expect(del.body.reservation.status).toBe('cancelled');
  });
});