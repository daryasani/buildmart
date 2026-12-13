import { useEffect, useState } from 'react';
import { FaRegStar, FaStar, FaStarHalfAlt } from 'react-icons/fa';
import {
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiMinus,
  FiPackage,
  FiPlus,
  FiShield,
  FiShoppingCart,
  FiSliders,
  FiTrash2,
  FiTruck,
} from 'react-icons/fi';
import Header from './components/Header';
import Footer from './components/Footer';
import ProductCard from './components/ProductCard';
import EmptyCart from './pages/EmptyCart';
import Account from './pages/Account';
import { api, asProduct } from './api';
import './App.css';

const SESSION_KEY = 'buildmart-session';

function formatPrice(price) {
  return `$${price.toFixed(2)}`;
}

function getRoute() {
  const hash = window.location.hash.replace('#', '');
  if (!hash || hash === '/') {
    return { page: 'catalog' };
  }

  if (hash.startsWith('/product/')) {
    return { page: 'product', id: Number(hash.replace('/product/', '')) };
  }

  if (hash === '/cart') {
    return { page: 'cart' };
  }
  if (hash === '/account') {
    return { page: 'account' };
  }

  return { page: 'catalog' };
}

function App() {
  const [route, setRoute] = useState(getRoute);
  const [search, setSearch] = useState('');
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY));
    } catch {
      return null;
    }
  });
  const [cart, setCart] = useState(null);
  const [cartError, setCartError] = useState('');
  const [cartPending, setCartPending] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [catalogRevision, setCatalogRevision] = useState(0);
  const token = session?.access_token;

  useEffect(() => {
    const onRouteChange = () => setRoute(getRoute());
    window.addEventListener('hashchange', onRouteChange);
    return () => window.removeEventListener('hashchange', onRouteChange);
  }, []);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    api('/cart', { token, signal: controller.signal }).then(setCart).catch((error) => {
      if (error.name === 'AbortError') return;
      if (error.status === 401) {
        localStorage.removeItem(SESSION_KEY);
        setSession(null);
      }
      setCartError(error.message);
    });
    return () => controller.abort();
  }, [token, catalogRevision]);

  function updateSession(nextSession) {
    if (nextSession) localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
    else localStorage.removeItem(SESSION_KEY);
    setSession(nextSession);
    setCart(null);
    setCartError('');
    setShowAuth(false);
  }

  async function changeCart(path, method, body, reportError = setCartError) {
    if (!token) {
      setShowAuth(true);
      return false;
    }
    setCartPending(true);
    setCartError('');
    try {
      setCart(await api(path, { method, body, token }));
      return true;
    } catch (error) {
      if (error.status === 401) {
        updateSession(null);
        setShowAuth(true);
        setCartError(error.message);
      } else {
        reportError(error.message);
      }
      return false;
    } finally {
      setCartPending(false);
    }
  }

  const items = cart?.items ?? [];
  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const cartBusy = cartPending || Boolean(token && !cart && !cartError);
  const addToCart = (product, quantity = 1) =>
    changeCart('/cart/items', 'POST', { product_id: product.id, quantity });

  return (
    <div className="app">
      <Header cartCount={cartCount} search={search} setSearch={setSearch}
        session={session} openAuth={() => setShowAuth(true)}
        cartPending={cartPending} />

      <main className="main">
        {showAuth && <AuthForm close={() => setShowAuth(false)} onSession={updateSession} />}
        {cartError && <p className="container error api-message" role="alert">{cartError}</p>}
        {route.page === 'account' && (
          <Account key={token} session={session} openAuth={() => setShowAuth(true)}
            logout={() => updateSession(null)} cartPending={cartPending}
            onProductsChanged={() => setCatalogRevision((revision) => revision + 1)} />
        )}
        {route.page === 'catalog' && (
          <CatalogPage search={search} addToCart={addToCart} cart={items} cartPending={cartBusy} />
        )}

        {route.page === 'product' && (
          <ProductRoute key={route.id} id={route.id} addToCart={addToCart} cart={items} cartPending={cartBusy} />
        )}

        {route.page === 'cart' && (session
          ? cart && <CartPage cart={cart} changeCart={changeCart} pending={cartPending} />
          : <section className="container api-message">
              <h1>Shopping Cart</h1>
              <button className="primary-button" onClick={() => setShowAuth(true)}>Sign in to open your cart</button>
            </section>
        )}
        {route.page === 'cart' && session && !cart && !cartError && <p className="container api-message">Loading cart...</p>}

      </main>

      <Footer />
    </div>
  );
}

function AuthForm({ close, onSession }) {
  const [register, setRegister] = useState(false);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setError('');
    setPending(true);
    try {
      const session = await api(register ? '/auth/register' : '/auth/login', {
        method: 'POST', body: { email: fields.get('email'), password: fields.get('password') },
      });
      onSession(session);
    } catch (error) {
      setError(error.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="container auth-form" onSubmit={submit}>
      <h2>{register ? 'Create account' : 'Sign in'}</h2>
      <label>Email <input name="email" type="email" autoComplete="email" required /></label>
      <label>Password <input name="password" type="password" minLength="8" maxLength="72"
        autoComplete={register ? 'new-password' : 'current-password'} required /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <div>
        <button className="primary-button" disabled={pending}>{register ? 'Register' : 'Sign in'}</button>
        <button type="button" disabled={pending} onClick={() => { setRegister(!register); setError(''); }}>
          {register ? 'Use existing account' : 'Create account'}
        </button>
        <button type="button" disabled={pending} onClick={close}>Close</button>
      </div>
    </form>
  );
}

function CatalogPage({ search, addToCart, cart, cartPending }) {
  const [sort, setSort] = useState('az');
  const [isFiltersOpen, setIsFiltersOpen] = useState(true);
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(400);
  const [rating, setRating] = useState('0');
  const [pagination, setPagination] = useState({ query: '', page: 1 });
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const sortBy = sort.startsWith('price') ? 'price' : 'title';
  const order = sort === 'az' || sort === 'price-up' ? 'asc' : 'desc';
  const filters = new URLSearchParams({ search, sort_by: sortBy, order, limit: 6 });
  if (minPrice > 0) filters.set('min_price', minPrice);
  if (maxPrice < 400) filters.set('max_price', maxPrice);
  if (rating !== '0') filters.set('min_rating', rating);
  const query = filters.toString();
  const page = pagination.query === query ? pagination.page : 1;
  const request = '/products?' + query + '&page=' + page;

  useEffect(() => {
    const controller = new AbortController();
    api(request, { signal: controller.signal })
      .then((data) => setResult({ request, ...data }))
      .catch((error) => {
        if (error.name !== 'AbortError') setError({ request, message: error.message });
      });
    return () => controller.abort();
  }, [request]);
  const data = result?.request === request ? result : null;
  const message = error?.request === request && !data ? error.message : '';
  const visibleProducts = data?.items.map(asProduct) ?? [];

  function clearFilters() {
    setRating('0');
    setMinPrice(0);
    setMaxPrice(400);
  }

  return (
    <section className="catalog container">
      <div className="page-title">
        <h1>Building Materials</h1>
        <p>Premium construction supplies for every project</p>
      </div>

      <div className="catalog-toolbar">
        <div className="toolbar-left">
          <button className="filter-toggle" onClick={() => setIsFiltersOpen((open) => !open)}>
            <FiSliders aria-hidden="true" />
            {isFiltersOpen ? 'Hide Filters' : 'Show Filters'}
          </button>
          {data && <p>Showing {visibleProducts.length} of {data.meta.total_items} products</p>}
        </div>

        <label className="sort-box">
          <span>sort by:</span>
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="az">Name (A-Z)</option>
            <option value="za">Name (Z-A)</option>
            <option value="price-up">Price: Low to High</option>
            <option value="price-down">Price: High to Low</option>
          </select>
        </label>
      </div>

      {isFiltersOpen && (
        <div className="filters">
          <div className="rating-filter">
            <h2>Minimum Rating</h2>
            <div>
              {['5', '4', '3'].map((stars) => (
                <label key={stars}>
                  <input
                    type="checkbox"
                    checked={rating === stars}
                    onChange={() => setRating((current) => (current === stars ? '0' : stars))}
                  />
                  <span>{stars}+ Stars</span>
                </label>
              ))}
            </div>
          </div>

          <div className="price-filter">
            <h2>Price Range</h2>
            <div className="double-range">
              <div
                className="range-line"
                style={{
                  left: `${(minPrice / 400) * 100}%`,
                  right: `${100 - (maxPrice / 400) * 100}%`,
                }}
              />
              <input
                type="range"
                min="0"
                max="400"
                step="1"
                value={minPrice}
                onChange={(event) =>
                  setMinPrice(Math.min(Number(event.target.value), maxPrice - 1))
                }
                aria-label="Minimum price"
              />
              <input
                type="range"
                min="0"
                max="400"
                step="1"
                value={maxPrice}
                onChange={(event) =>
                  setMaxPrice(Math.max(Number(event.target.value), minPrice + 1))
                }
                aria-label="Maximum price"
              />
            </div>
            <div>
              <span>${minPrice}</span>
              <span>{maxPrice === 400 ? 'Any maximum' : '$' + maxPrice}</span>
            </div>
          </div>

          <button className="clear-filters" onClick={clearFilters}>
            Clear All Filters
          </button>
        </div>
      )}

      <div className="product-grid">
        {visibleProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            addToCart={addToCart}
            inCart={cart.some((item) => item.product_id === product.id)}
            disabled={cartPending || product.stock_quantity === 0}
          />
        ))}
      </div>

      {message && <p className="error api-message" role="alert">{message}</p>}
      {!message && !data && <p className="api-message">Loading products...</p>}
      {data && visibleProducts.length === 0 && (
        <div className="empty-filter">
          <h2>No products found</h2>
          <p>Try changing the filters or search request.</p>
        </div>
      )}
      {data && (data.meta.total_pages > 1 || page > 1) && (
        <nav className="catalog-pagination" aria-label="Catalog pages">
          <button disabled={page === 1} onClick={() => setPagination({ query, page: page - 1 })}>Previous</button>
          <span>Page {page} of {Math.max(page, data.meta.total_pages)}</span>
          <button disabled={page >= data.meta.total_pages} onClick={() => setPagination({ query, page: page + 1 })}>Next</button>
        </nav>
      )}
    </section>
  );
}

function ProductRoute({ id, ...props }) {
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    api('/products/' + id, { signal: controller.signal })
      .then((data) => setProduct(asProduct(data)))
      .catch((error) => {
        if (error.name !== 'AbortError') setError(error.message);
      });
    return () => controller.abort();
  }, [id]);

  if (error) return <p className="container error api-message" role="alert">{error}</p>;
  if (!product) return <p className="container api-message">Loading product...</p>;
  return <ProductPage product={product} {...props} />;
}

function ProductPage({ product, addToCart, cart, cartPending }) {
  const [currentImage, setCurrentImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isSpecsOpen, setIsSpecsOpen] = useState(false);
  const productInCart = cart.some((item) => item.product_id === product.id);
  const specs = product.specs ?? [];

  function changeSlide(direction) {
    setCurrentImage((current) => {
      const lastIndex = product.images.length - 1;
      if (direction === 'prev') {
        return current === 0 ? lastIndex : current - 1;
      }

      return current === lastIndex ? 0 : current + 1;
    });
  }

  return (
    <section className="product-page container">
      <nav className="breadcrumbs">
        <a href="#/">Products</a>
        <span>/</span>
        <span>{product.name}</span>
      </nav>

      <div className="product-detail">
        <div className="gallery">
          <div className="main-image">
            <img src={product.images[currentImage]} alt={product.name} />
            <button className="gallery-arrow left" onClick={() => changeSlide('prev')} aria-label="Previous image">
              <FiChevronLeft aria-hidden="true" />
            </button>
            <button className="gallery-arrow right" onClick={() => changeSlide('next')} aria-label="Next image">
              <FiChevronRight aria-hidden="true" />
            </button>
          </div>

          <div className="thumbs">
            {product.images.map((image, index) => (
              <button
                key={`${product.id}-image-${index}`}
                className={currentImage === index ? 'active-thumb' : ''}
                onClick={() => setCurrentImage(index)}
                aria-label={`${product.name} view ${index + 1}`}
              >
                <img src={image} alt={`${product.name} view ${index + 1}`} />
              </button>
            ))}
          </div>
        </div>

        <div className="product-info">
          <h1>{product.name}</h1>
          <Rating value={product.rating} size="large" />

          <div className="price-line">
            <span>{formatPrice(product.price)}</span>
            <p>/unit</p>
          </div>

          <div className="benefits">
            <Benefit icon={<FiPackage />} title="Quality Assured" text="Premium grade material" />
            <Benefit icon={<FiTruck />} title="Fast Delivery" text="2-5 business days" />
            <Benefit icon={<FiShield />} title="Warranty" text="30-day guarantee" />
          </div>

          <div className="quantity">
            <label>Quantity</label>
            <div>
              <button onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Decrease quantity">
                <FiMinus aria-hidden="true" />
              </button>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(event) => setQuantity(Math.max(1, Math.trunc(Number(event.target.value))))}
              />
              <button onClick={() => setQuantity((value) => value + 1)} aria-label="Increase quantity">
                <FiPlus aria-hidden="true" />
              </button>
            </div>
          </div>

          <button className="primary-button wide" disabled={cartPending || quantity > product.stock_quantity}
            onClick={() => addToCart(product, quantity)}>
            <FiShoppingCart aria-hidden="true" />
            {product.stock_quantity === 0 ? 'Out of stock' : productInCart ? 'Add More to Cart' : 'Add to Cart'}
          </button>

          <div className="description">
            <h2>Description</h2>
            <p>{product.description}</p>
          </div>

          <div className="accordion">
            <button onClick={() => setIsSpecsOpen((open) => !open)} className={isSpecsOpen ? 'open' : ''}>
              Technical Specifications
              <FiChevronDown aria-hidden="true" />
            </button>
            <div className={isSpecsOpen ? 'accordion-content open' : 'accordion-content'}>
              {specs.map((spec) => (
                <div key={spec.name}>
                  <strong>{spec.name}</strong>
                  <span>{spec.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

    </section>
  );
}

function CartPage({ cart, changeCart, pending }) {
  const [promoCode, setPromoCode] = useState('');
  const [promoError, setPromoError] = useState('');
  const itemPath = (id) => '/cart/items/' + id;

  function applyPromo() {
    setPromoError('');
    void changeCart('/cart/apply-promo', 'POST', { code: promoCode }, setPromoError);
  }

  function changeQuantity(item, difference) {
    const quantity = item.quantity + difference;
    if (quantity === 0) return changeCart(itemPath(item.id), 'DELETE');
    return changeCart(itemPath(item.id), 'PATCH', { quantity });
  }

  if (cart.items.length === 0) {
    return <EmptyCart />;
  }

  return (
    <section className="cart-page container">
      <h1>Shopping Cart</h1>

      <div className="cart-layout">
        <div>
          <div className="cart-table">
            <div className="cart-head">
              <span>Product</span>
              <span>Price</span>
              <span>Quantity</span>
              <span>Total</span>
            </div>

            {cart.items.map((product) => (
              <div className="cart-row" key={product.id}>
                <div className="cart-product">
                  <a href={`#/product/${product.product_id}`}>
                    <img src={product.image} alt={product.title} />
                  </a>
                  <div>
                    <a href={`#/product/${product.product_id}`}>{product.title}</a>
                    <button className="mobile-remove" disabled={pending} onClick={() => changeCart(itemPath(product.id), 'DELETE')}>
                      Remove
                    </button>
                  </div>
                </div>

                <div className="cart-price">
                  <span>Price: </span>
                  {formatPrice(product.price)}
                </div>

                <div className="cart-control">
                  <button disabled={pending} onClick={() => changeQuantity(product, -1)} aria-label={`Decrease ${product.title}`}>
                    <FiMinus aria-hidden="true" />
                  </button>
                  <span>{product.quantity}</span>
                  <button disabled={pending} onClick={() => changeQuantity(product, 1)} aria-label={`Increase ${product.title}`}>
                    <FiPlus aria-hidden="true" />
                  </button>
                </div>

                <div className="cart-total">
                  <span>Total: </span>
                  <strong>{formatPrice(product.line_total)}</strong>
                  <button className="remove-icon" disabled={pending} onClick={() => changeCart(itemPath(product.id), 'DELETE')} aria-label={`Remove ${product.title}`}>
                    <FiTrash2 aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="promo">
            <h3>Have a promo code?</h3>
            <div>
              <input
                type="text"
                placeholder="Enter promo code"
                value={promoCode}
                disabled={pending}
                onChange={(event) => {
                  setPromoCode(event.target.value);
                  setPromoError('');
                }}
              />
              <button type="button" disabled={pending || !promoCode.trim()} onClick={applyPromo}>Apply</button>
            </div>
            {promoError && <p className="error" role="alert">{promoError}</p>}
            {cart.promo_code && <p className="success">{cart.promo_code} applied</p>}
          </div>
        </div>

        <aside className="summary">
          <h2>Order Summary</h2>
          <div className="summary-lines">
            <p>
              <span>Subtotal</span>
              <span>{formatPrice(cart.subtotal)}</span>
            </p>
            {cart.discount > 0 && (
              <p className="success">
                <span>Discount</span>
                <span>-{formatPrice(cart.discount)}</span>
              </p>
            )}
          </div>
          <div className="summary-total">
            <span>Total</span>
            <span>{formatPrice(cart.total)}</span>
          </div>
          <a className="continue-link" href="#/">Continue Shopping</a>
        </aside>
      </div>
    </section>
  );
}

function Rating({ value, size = 'small' }) {
  const fullStars = Math.floor(value);
  const hasHalfStar = value % 1 !== 0;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  return (
    <div className={`rating ${size}`}>
      {Array.from({ length: fullStars }).map((_, index) => (
        <FaStar key={`full-${index}`} aria-hidden="true" />
      ))}
      {hasHalfStar && <FaStarHalfAlt aria-hidden="true" />}
      {Array.from({ length: emptyStars }).map((_, index) => (
        <FaRegStar key={`empty-${index}`} aria-hidden="true" />
      ))}
      <p>({value.toFixed(1)})</p>
    </div>
  );
}

function Benefit({ icon, title, text }) {
  return (
    <div className="benefit">
      <span>{icon}</span>
      <div>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
    </div>
  );
}

export default App;
