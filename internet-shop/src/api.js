const base = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/$/, '');

export async function api(path, { method = 'GET', body, token, signal } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = 'Bearer ' + token;
  const response = await fetch(base + path, { method, headers, signal, body: JSON.stringify(body) });
  if (response.status === 204) return null;
  const data = await response.json();
  if (!response.ok) {
    const message = Array.isArray(data.message) ? data.message.join('. ') : data.message;
    const error = new Error(message || 'The request failed.');
    error.status = response.status;
    throw error;
  }
  return data;
}

export function asProduct(product) {
  return { ...product, name: product.title, image: product.images[0] };
}
