import { SlMagnifier } from "react-icons/sl";
import { FiShoppingCart } from "react-icons/fi";
import cartIcon from '../assets/cart-icon.png';
import searchIcon from '../assets/search_magnifier.png';
function Header() {
  return (
    <header style={{
      backgroundColor: '#FFFFFF',   
      height: '81px',                 
      padding: '0 126.5px',              
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderBottom: '1px solid #e5e7eb',
      gap: '50px'

    }}>
      
      {/* Логотип и название */}
<div style={{
  display: 'flex',
  alignItems: 'center',
  gap: '8px'                    
}}>
  
  {/* Квадрат с буквами BM */}
  <div style={{
    width: '40px',              
    height: '40px',             
    backgroundColor: '#F54900', 
    borderRadius: '10px',       
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',             
    fontSize: '20px',           
    fontWeight: '700'           
  }}>
    BM
  </div>
  
  {/* Текст названия */}
  <span style={{
    fontSize: '20px',
    fontWeight: '700',
    color: '#101828'
  }}>
    BuildMart
  </span>
</div>

      {/* Навигация */}
      <nav style={{
        display: 'flex',
        gap: '32px'                    
      }}>
        <a href="#" style={{
          textDecoration: 'none',
          fontSize: '16px',            
          color: '#364153',           
          fontWeight: '400'
        }}>Products</a>
        <a href="#" style={{
          textDecoration: 'none',
          fontSize: '16px',
          color: '#364153',
          fontWeight: '400'
        }}>Categories</a>
        <a href="#" style={{
          textDecoration: 'none',
          fontSize: '16px',
          color: '#364153',
          fontWeight: '400'
        }}>Deals</a>
        <a href="#" style={{
          textDecoration: 'none',
          fontSize: '16px',
          color: '#364153',
          fontWeight: '400'
        }}>About</a>
      </nav>

      {/* Поиск */}
<div style={{
  display: 'flex',
  alignItems: 'center',
  backgroundColor: 'white',
  borderRadius: '10px',
  border: '1px solid #D1D5DC',
  width: '448px',
  height: '42px',
  padding: '0 12px',  
  gap: '8px' 
}}>
  {/* ИКОНКА ЛУПЫ */}
  <SlMagnifier /> 
  

    
  <input 
    type="text"
    placeholder="Search products..."
    style={{
      border: 'none',
      background: 'none',
      outline: 'none',
      width: '100%',
      fontSize: '16px'
    }}
  />
</div>

     {/* Корзина */}
<div style={{
  cursor: 'pointer',
  position: 'relative'
}}>
  <FiShoppingCart size={24} color="#364153" /> 
    
  <span style={{
  position: 'absolute',
  top: '-12px',
  right: '-14px',
  backgroundColor: '#FF4444',
  color: 'white',
  borderRadius: '50%',
  width: '24px',                 
  height: '24px',                
  display: 'flex',               
  alignItems: 'center',          
  justifyContent: 'center',      
  fontSize: '12px',
  fontWeight: 'bold'
}}>
  0
</span>
</div>
    </header>
  );
}

export default Header;