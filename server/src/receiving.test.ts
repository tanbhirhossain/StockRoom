import test from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = 'http://localhost:3000/api';

test('allows part receipt of 3/5 units showing 2 open, and rejects over-receipt', async () => {
  const createRes = await fetch(`${BASE_URL}/purchase-orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      item: `SAREE-SILK-BLUE-${Date.now()}`,
      site: 'DHAKA-MAIN',
      orderedQuantity: 5,
    }),
  });
  assert.equal(createRes.status, 201);
  const po = await createRes.json();
  assert.equal(po.openQuantity, 5);

  const partRes = await fetch(`${BASE_URL}/purchase-orders/${po.id}/receive`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ quantity: 3, actor: 'tanbhirhossain' }),
  });
  assert.equal(partRes.status, 200);
  const afterPart = await partRes.json();
  assert.equal(afterPart.receivedQuantity, 3);
  assert.equal(afterPart.openQuantity, 2);

  const overRes = await fetch(`${BASE_URL}/purchase-orders/${po.id}/receive`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ quantity: 3, actor: 'tanbhirhossain' }),
  });
  assert.equal(overRes.status, 400);
});
