import test from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = 'http://localhost:3000/api';

test('creates movements, sums stock on hand, and rejects updates/deletes', async () => {
  const item = `KURTI-RED-M-${Date.now()}`;
  const site = 'DHAKA-MAIN';

  const res1 = await fetch(`${BASE_URL}/movements`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ item, site, quantity: 20, actor: 'tanbhirhossain' }),
  });
  assert.equal(res1.status, 201);
  const mov1 = await res1.json();
  assert.equal(mov1.actor, 'tanbhirhossain');
  assert.ok(mov1.createdAt);

  const res2 = await fetch(`${BASE_URL}/movements`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ item, site, quantity: -5, actor: 'tanbhirhossain' }),
  });
  assert.equal(res2.status, 201);

  const stockRes = await fetch(`${BASE_URL}/stock-on-hand?item=${item}&site=${site}`);
  const stockData = await stockRes.json();
  assert.equal(stockData.stockOnHand, 15);

  const putRes = await fetch(`${BASE_URL}/movements/${mov1.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ quantity: 100 }),
  });
  assert.equal(putRes.status, 405);

  const delRes = await fetch(`${BASE_URL}/movements/${mov1.id}`, { method: 'DELETE' });
  assert.equal(delRes.status, 405);
});
