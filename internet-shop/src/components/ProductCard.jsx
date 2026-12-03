import { FaStar, FaStarHalfAlt } from 'react-icons/fa';
import { FiShoppingCart } from 'react-icons/fi';

function formatPrice(price) {
  return `$${price.toFixed(2)}`;
}

function Rating({ value }) {
  return (
    <div className="rating">
      {Array.from({ length: Math.floor(value) }).map((_, index) => (
        <FaStar key={`star-${index}`} aria-hidden="true" />
      ))}
      {value % 1 !== 0 && <FaStarHalfAlt aria-hidden="true" />}
      <p>({value.toFixed(1)})</p>
    </div>
  );
}

function ProductCard({ product, addToCart, inCart, disabled }) {
  return (
    <article className="product-card">
      <a className="product-image" href={`#/product/${product.id}`}>
        <img src={product.image} alt={product.name} />
      </a>

      <div className="product-body">
        <a href={`#/product/${product.id}`}>
          <h2>{product.name}</h2>
        </a>
        <Rating value={product.rating} />

        <div className="card-bottom">
          <strong>{formatPrice(product.price)}</strong>
          <button disabled={disabled} onClick={() => addToCart(product)}>
            <FiShoppingCart aria-hidden="true" />
            {product.stock_quantity === 0 ? 'Out of stock' : inCart ? 'Add More' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
