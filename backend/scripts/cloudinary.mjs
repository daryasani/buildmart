import { createHash } from 'node:crypto';

const { CLOUDINARY_URL, ADMIN_TOKEN, API_URL = 'http://localhost:3000/api' } = process.env;
if (!CLOUDINARY_URL || !ADMIN_TOKEN) {
  throw new Error('Set CLOUDINARY_URL and ADMIN_TOKEN');
}
const credentials = new URL(CLOUDINARY_URL);
const cloud = credentials.hostname;
const apiKey = decodeURIComponent(credentials.username);
const apiSecret = decodeURIComponent(credentials.password);

async function json(url, options) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(60000) });
  if (!response.ok) throw new Error(new URL(url).pathname + ' returned HTTP ' + response.status);
  return response.json();
}

async function upload(file, publicId) {
  const timestamp = String(Math.floor(Date.now() / 1000));
  const signature = createHash('sha1')
    .update('public_id=' + publicId + '&timestamp=' + timestamp + apiSecret).digest('hex');
  const body = new URLSearchParams({ file, public_id: publicId, timestamp, api_key: apiKey, signature });
  const image = await json('https://api.cloudinary.com/v1_1/' + cloud + '/image/upload', { method: 'POST', body });
  return image.secure_url;
}

const base = API_URL.replace(/\/$/, '');
let page = 1;
let totalPages;
do {
  const catalog = await json(base + '/products?limit=100&sort_by=title&page=' + page);
  totalPages = catalog.meta.total_pages;
  for (const product of catalog.items) {
    if (product.images.every((url) => new URL(url).hostname === 'res.cloudinary.com' &&
      new URL(url).pathname.startsWith('/' + cloud + '/'))) continue;
    const images = [];
    for (const [index, url] of product.images.entries()) {
      const digest = createHash('sha256').update(url).digest('hex').slice(0, 12);
      images.push(await upload(url, 'buildmart/product-' + product.id + '-' + index + '-' + digest));
    }
    await json(base + '/products/' + product.id, {
      method: 'PATCH',
      headers: { Authorization: 'Bearer ' + ADMIN_TOKEN, 'Content-Type': 'application/json' },
      body: JSON.stringify({ images }),
    });
    console.log('Updated images for product', product.id);
  }
  page += 1;
} while (page <= totalPages);
