import { FaArrowRight } from 'react-icons/fa6';

function EmptyCart() {
  return (
    <section className="empty-cart container">
      <h1>Your Cart is Empty</h1>
      <p>Start shopping to add items to your cart</p>
      <a href="#/" className="primary-button">
        Browse Products
        <FaArrowRight aria-hidden="true" />
      </a>
    </section>
  );
}

export default EmptyCart;
