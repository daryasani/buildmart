import { FaArrowRight } from "react-icons/fa6";

function EmptyCart() {
  return (

    <div style={{textAlign: 'center'}}> 
    <h1 style = {{color: '#101828', fontWeight: '700', fontSize: '30px', marginBottom: '16px'}}>Your Cart is Empty</h1>
    <h2 style = {{color: '#4A5565', fontWeight: '400', fontSize: '16px', marginBottom: '32px'}}>Start shopping to add items to your cart</h2>

    <div style = {{marginBottom: '181px'}}>
    <button style = {{
      display: 'inline-flex',
      height: '48px',
      width: '204.81px',
      color: '#FFFFFF',
      backgroundColor: '#F54900',
      borderRadius: '10px',
      fontSize: '16px',
      outline: 'none',
      cursor: 'pointer',
      alignItems: 'center',    
      justifyContent: 'center', 
      border: 'none',
      gap: '9px',
      }}>
      Browse Products
      <FaArrowRight />
      </button>
    
    </div>

    </div>
  );
}

export default EmptyCart;