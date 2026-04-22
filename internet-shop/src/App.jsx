import Header from './components/Header';
import Footer from './components/Footer';
import ProductCard from './components/ProductCard';
import { products, technical_specifications } from './data/products';

function App() {
  // Берем первый товар из списка (для теста)
  const testProduct = products[0];
  
  return (
    <div>
      <Header />
      
      <div style={{ padding: '40px', maxWidth: '400px', margin: '0 auto' }}>
        <ProductCard 
          product={testProduct} 
          specifications={technical_specifications}
        />
      </div>
      
      <Footer />        
    </div>
  );
}

export default App;