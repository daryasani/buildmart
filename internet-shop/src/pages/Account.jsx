import { useEffect, useState } from 'react';
import { api } from '../api';

export default function Account({ session, openAuth, logout, cartPending, onProductsChanged }) {
  const isAdmin = session?.user?.role === 'admin';
  return (
    <section className="container account-page">
      <h1>Account</h1>
      {session ? (
        <>
          <p>{session.user.email} · {isAdmin ? 'Administrator' : 'Customer'}</p>
          <div className="account-actions">
            <a href="#/cart">View cart</a>
            <button type="button" className="account-button" onClick={logout} disabled={cartPending}>Sign out</button>
          </div>
          {isAdmin && <ProductManager token={session.access_token} onProductsChanged={onProductsChanged} />}
        </>
      ) : <button className="primary-button" onClick={openAuth}>Sign in to your account</button>}
    </section>
  );
}

function ProductManager({ token, onProductsChanged }) {
  const [page, setPage] = useState(1);
  const [catalog, setCatalog] = useState(null);
  const [revision, setRevision] = useState(0);
  const [selected, setSelected] = useState(null);
  const [pending, setPending] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [message, setMessage] = useState(null);

  useEffect(() => {
    const request = new AbortController();
    api('/products?page=' + page, { signal: request.signal }).then(setCatalog).catch((error) => {
      if (error.name !== 'AbortError') setLoadError(error.message);
    });
    return () => request.abort();
  }, [page, revision]);

  function loadPage(nextPage) {
    setLoadError('');
    setCatalog(null);
    setPage(nextPage);
    setRevision((value) => value + 1);
  }

  function selectProduct(product) {
    setMessage(null);
    setSelected(product);
  }

  async function writeProduct(method, product, body) {
    setMessage(null);
    setPending(true);
    try {
      await api(product.id ? '/products/' + product.id : '/products', { method, token, body });
      setSelected(null);
      setMessage({ text: method === 'DELETE' ? 'Product deleted.' : 'Product saved.' });
      onProductsChanged();
      const lastOnPage = method === 'DELETE' && catalog?.items.length === 1;
      loadPage(lastOnPage ? Math.max(1, page - 1) : page);
    } catch (error) {
      setMessage({ text: error.message, error: true });
    } finally {
      setPending(false);
    }
  }

  function save(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const images = fields.get('images').split(/\r?\n/).map((url) => url.trim()).filter(Boolean);
    if (images.length < 3) {
      setMessage({ text: 'Enter at least three image URLs.', error: true });
      return;
    }
    void writeProduct(selected.id ? 'PATCH' : 'POST', selected, {
      title: fields.get('title').trim(),
      description: fields.get('description').trim(),
      price: Number(fields.get('price')),
      rating: Number(fields.get('rating')),
      stock_quantity: Number(fields.get('stock_quantity')),
      images,
    });
  }

  return (
    <section className="product-manager">
      <div className="account-actions">
        <h2>Manage products</h2>
        <button className="primary-button" disabled={pending} onClick={() => selectProduct({})}>Add product</button>
      </div>
      {message && <p className={message.error ? 'error' : ''} role={message.error ? 'alert' : 'status'}>{message.text}</p>}
      {selected && (
        <form key={selected.id ?? 'new'} className="product-editor" onSubmit={save}>
          <h3>{selected.id ? 'Edit product' : 'New product'}</h3>
          <fieldset disabled={pending}>
            <label>Title <input name="title" defaultValue={selected.title} required maxLength={200} /></label>
            <label>Description <textarea name="description" defaultValue={selected.description} required maxLength={10000} /></label>
            <div className="product-editor-numbers">
              <label>Price <input name="price" type="number" defaultValue={selected.price} min="0" max="9999999999.99" step="0.01" required /></label>
              <label>Rating <input name="rating" type="number" defaultValue={selected.rating ?? 0} min="0" max="5" step="any" required /></label>
              <label>Stock quantity <input name="stock_quantity" type="number" defaultValue={selected.stock_quantity ?? 0} min="0" max="2147483647" step="1" required /></label>
            </div>
            <label>Image URLs (at least three, one per line)
              <textarea name="images" rows={4} defaultValue={selected.images?.join('\n')} required />
            </label>
            <div className="account-actions">
              <button className="primary-button">Save product</button>
              <button type="button" className="account-button" onClick={() => selectProduct(null)}>Cancel</button>
            </div>
          </fieldset>
        </form>
      )}
      {loadError && <p className="error" role="alert">{loadError} <button onClick={() => loadPage(page)}>Retry</button></p>}
      {!catalog && !loadError && <p role="status">Loading products…</p>}
      {catalog?.items.length === 0 && <p>No products on this page.</p>}
      {catalog?.items.length > 0 && (
        <ul className="managed-products">
          {catalog.items.map((product) => (
            <li key={product.id}>
              <a href={'#/product/' + product.id}>{product.title}</a>
              <span>${product.price.toFixed(2)}</span>
              <button className="account-button" disabled={pending} onClick={() => selectProduct(product)}>Edit</button>
              <button className="account-button" disabled={pending} onClick={() => {
                if (window.confirm('Delete ' + product.title + '?')) void writeProduct('DELETE', product);
              }}>Delete</button>
            </li>
          ))}
        </ul>
      )}
      {(page > 1 || catalog?.meta.total_pages > 1) && (
        <div className="account-actions">
          <button className="account-button" disabled={pending || page === 1} onClick={() => loadPage(page - 1)}>Previous</button>
          <span>Page {page}</span>
          <button className="account-button" disabled={pending || !catalog || page >= catalog.meta.total_pages}
            onClick={() => loadPage(page + 1)}>Next</button>
        </div>
      )}
    </section>
  );
}
