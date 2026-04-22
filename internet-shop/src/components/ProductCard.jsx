import { PiCube } from "react-icons/pi";
import { LuTruck } from "react-icons/lu";
import { LuShield } from "react-icons/lu";

function ProductCard({ product }) {
  return (
    <div>

    <div style = {{fontSize: '14px', fontWeight: '400', color: '#4A5565', marginBottom: '24px'}}>
        <p>Products / {product.name}</p>
    </div>

    <div style = {{}}>
        <h1>{product.name}</h1>


    </div>

    <div style = {{}}>
        <div>
            <PiCube />
            <h1>Quality Assured</h1>
            <h2>Premium grade material</h2>
        </div>

        <div>
            <LuTruck />
            <h1>Fast Delivery</h1>
            <h2>2-5 business days</h2>
        </div>

         <div>
            <LuShield />
            <h1>Warranty</h1>
            <h2>30-day guarantee</h2>
        </div>


        
    </div> 







    <div style={{ border: '1px solid red', padding: '20px' }}>
      <h2>{product.name}</h2>
      <p>Цена: ${product.price}</p>
      <p>Рейтинг: {product.rating}</p>
    </div>

    </div>

  );
}

export default ProductCard;