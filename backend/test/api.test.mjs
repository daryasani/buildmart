import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { before, test } from 'node:test';

const port = process.env.BUILDMART_TEST_PORT ?? '13087';
const api = 'http://127.0.0.1:' + Number(port) + '/api';

async function request(path, { method = 'GET', token, body, status = 200 } = {}) {
  const headers = {};
  if (token) headers.Authorization = 'Bearer ' + token;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(api + path, { method, headers, body: JSON.stringify(body), signal: AbortSignal.timeout(10_000) });
  const data = await response.json();
  assert.equal(response.status, status, method + ' ' + path + ' → ' + JSON.stringify(data));
  return data;
}

async function registerCustomer() {
  const session = await request('/auth/register', {
    method: 'POST',
    body: { email: randomUUID() + '@example.test', password: randomUUID() },
    status: 201,
  });
  assert.equal(session.user.role, 'customer');
  return session.access_token;
}

const readCart = (token) => request('/cart', { token });
const addItem = (token, productId) => request('/cart/items', {
  method: 'POST', token, body: { product_id: productId, quantity: 1 }, status: 201,
});

let product;
before(async () => {
  const catalog = await request('/products?limit=100');
  product = catalog.items.find((item) => item.stock_quantity > 0 && item.price >= 1);
  assert.ok(product, 'The test database needs a stocked product priced at least $1');
});

test('a customer cannot delete a product', async () => {
  const token = await registerCustomer();
  await request('/products/' + product.id, { method: 'DELETE', token, status: 403 });
  assert.equal((await request('/products/' + product.id)).id, product.id);
});

test('a customer cannot edit another customer’s cart item', async () => {
  const owner = await registerCustomer();
  const other = await registerCustomer();
  const cart = await addItem(owner, product.id);
  await request('/cart/items/' + cart.items[0].id, {
    method: 'PATCH', token: other, body: { quantity: 2 }, status: 404,
  });
  assert.deepEqual((await readCart(other)).items, []);
  assert.equal((await readCart(owner)).items[0].quantity, 1);
});

test('an invalid code leaves the cart unchanged and SAVE10 discounts it by 10%', async () => {
  const token = await registerCustomer();
  const cart = await addItem(token, product.id);
  const applyPromo = (code, status) => request('/cart/apply-promo', {
    method: 'POST', token, body: { code }, status,
  });
  const error = await applyPromo('WRONG123', 404);
  assert.equal(error.message, 'Invalid or inactive promo code');
  assert.deepEqual(await readCart(token), cart);

  const discounted = await applyPromo('SAVE10', 200);
  const subtotalCents = Math.round(cart.subtotal * 100);
  const discountCents = Math.round(subtotalCents / 10);
  assert.equal(discounted.promo_code, 'SAVE10');
  assert.equal(discounted.discount_percentage, 10);
  assert.equal(discounted.discount, discountCents / 100);
  assert.equal(discounted.total, (subtotalCents - discountCents) / 100);
});
