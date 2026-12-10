import { FiSearch, FiShoppingCart } from 'react-icons/fi';

function Header({ cartCount, search, setSearch, session, openAuth, cartPending }) {
  return (
    <header className="header">
      <div className="header-inner">
        <a className="logo" href="#/">
          <div>BM</div>
          <span>BuildMart</span>
        </a>

        <nav className="nav">
          <a href="#/">Products</a>
          <a href="#/">Categories</a>
          <a href="#/">Deals</a>
          <a href="#/">About</a>
        </nav>

        <label className="search">
          <FiSearch aria-hidden="true" />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              if (window.location.hash && window.location.hash !== '#/') window.location.hash = '#/';
            }}
          />
        </label>

        {session
          ? <a className="account-button" href="#/account">Account</a>
          : <button className="account-button" disabled={cartPending} onClick={openAuth}>Sign in</button>}

        <a className="cart-link" href="#/cart" aria-label="Open cart">
          <FiShoppingCart aria-hidden="true" />
          {cartCount > 0 && <strong>{cartCount}</strong>}
        </a>
      </div>
    </header>
  );
}

export default Header;
