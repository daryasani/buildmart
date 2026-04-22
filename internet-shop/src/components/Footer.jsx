import { IoLogoFacebook } from "react-icons/io5";
import { TbBrandTwitter } from "react-icons/tb";
import { FaInstagram } from "react-icons/fa";
import { FiLinkedin } from "react-icons/fi";
import { MdOutlineEmail } from "react-icons/md";
function Footer() {
  return (
    <footer style={{
      backgroundColor: '#101828',
      display: 'flex',
      justifyContent: 'center',
      flexDirection: 'column',      
      padding: '48px 32px 32px 32px'          
      
    }}>
     
<div style = {{
  display: 'flex',
  gap: '32px',
  justifyContent: 'center'  
  
}}> 
{/* ПЕРВЫЙ РЯД */}
{/* первый столбик */}
<div style = {{color: '#D1D5DC', width: '327.25px'}}>
  <h3 style={{color: '#FFFFFF', fontSize: '18px', fontWeight: '700', marginBottom: '16px'}}>BuildMart</h3>
  <p style={{fontSize: '14px', fontWeight: '400', marginBottom: '15.5px'}}>
    Your trusted source for premium building 
    <br />
    materials and construction supplies since
    <br />
     1995.
  </p>
  <div style = {{display: 'flex', gap: '12px'}}>
    <IoLogoFacebook />
    <TbBrandTwitter />
    <FaInstagram />
    <FiLinkedin />
  </div>
</div>
 
{/* второй столбик */}
<div style = {{display: 'flex', flexDirection: 'column', width: '227.25px'}}> 
  <h3 style = {{color: '#FFFFFF', fontSize: '18px', fontWeight: '700', marginBottom: '16px'}}>QuickLinks</h3>
  <a href="#" style = {{fontSize: '14px', fontWeight: '400', marginBottom: '10.5px', textDecoration: 'none', color: '#D1D5DC'}}>About Us</a>
  <a href="#" style  = {{fontSize: '14px', fontWeight: '400', marginBottom: '10.5px', textDecoration: 'none', color: '#D1D5DC'}}>Products</a>
  <a href="#" style = {{fontSize: '14px', fontWeight: '400', marginBottom: '10.5px', textDecoration: 'none', color: '#D1D5DC'}}>Delivery Info</a>
  <a href="#"style = {{fontSize: '14px', fontWeight: '400', textDecoration: 'none', color: '#D1D5DC'}}>Returns Policy</a>
</div>

{/* третий столбик */}
<div style={{display: 'flex', flexDirection: 'column', width: '227.25px'}}>
  <h3 style = {{color: '#FFFFFF', fontSize: '18px', fontWeight: '700', marginBottom: '16px'}}>Customer Service</h3>
  <a href = "#" style = {{fontSize: '14px', fontWeight: '400', marginBottom: '10.5px', textDecoration: 'none', color: '#D1D5DC'}}>Contact Us</a>
  <a href = "#" style = {{fontSize: '14px', fontWeight: '400', marginBottom: '10.5px', textDecoration: 'none', color: '#D1D5DC'}}>FAQs</a>
  <a href = "#" style = {{fontSize: '14px', fontWeight: '400', marginBottom: '10.5px', textDecoration: 'none', color: '#D1D5DC'}}>Shipping & Tracking</a>
  <a href = "#" style = {{fontSize: '14px', fontWeight: '400', marginBottom: '10.5px', textDecoration: 'none', color: '#D1D5DC'}}>Privacy Policy</a>
</div>


{/* четвертый столбик */}
<div style={{width: '327.25px', }}>
  <h3 style = {{color: '#FFFFFF', fontSize: '18px',  marginBottom: '16px'}}>Newsletter</h3>
  <p style = {{color: '#D1D5DC', fontSize: '14px',  marginBottom: '16px'}}>Subscribe for updates and exclusive deals.</p>

<div style={{display: 'flex', gap: '8px'}}>
  <input 
  type="text"
  placeholder="Email address"
  style={{ outlineColor: '#F54900', paddingLeft: '12px', backgroundColor: '#1E2939', border: '1px solid #364153', borderRadius: '10px', color: '#D1D5DC80' }}>
  </input>

  <button style={{
  display: 'flex',           
  alignItems: 'center',      
  justifyContent: 'center',
  width: '48px',
  height: '38px',
  backgroundColor: '#F54900',
  borderRadius: '10px',
  border: 'none', 
}}>
  <MdOutlineEmail style ={{width: '16px', height: '16px', color: '#FFFFFF'}} />
</button>
</div>
</div>
</div>


<div style= {{
    display: 'flex',
    justifyContent: 'center',
    gap: '4px',
    borderTop: '1px solid #1E2939',
    marginTop: '10px',
    paddingTop: '33.5px'
}}>

<div style={{ textAlign: 'left', width: '394.66px' }}>
    <h3 style = {{color: '#FFFFFF', fontSize: '14px', fontWeight: '600', marginBottom: '3.5px'}}>Phone</h3>
    <p style = {{color: '#D1D5DC', fontSize: '14px', fontWeight: '400', marginBottom: '31.5px'}}>1-800-BUILD-MART</p>
</div>

<div style={{ textAlign: 'left', width: '394.66px' }}>
    <h3  style = {{color: '#FFFFFF', fontSize: '14px', fontWeight: '600', marginBottom: '4px'}}>Email</h3>
    <p style = {{color: '#D1D5DC', fontSize: '14px', fontWeight: '400'}}>support@buildmart.com</p>
</div>

<div style={{ textAlign: 'left', width: '394.66px'}}>
    <h3 style = {{color: '#FFFFFF', fontSize: '14px', fontWeight: '600'}}>Address</h3>
    <p style = {{color: '#D1D5DC', fontSize: '14px', fontWeight: '400'}}>123 Construction Ave, Builder City, BC 12345</p>
</div>
</div>



<p style = {{fontSize: '14px', color: '#D1D5DC', fontWeight: '400', textAlign: 'center', marginBottom: '20px', borderTop: '1px solid #1E2939', paddingTop: '33px'}}> © 2026 BuildMart. All rights reserved. </p>


    </footer>
  );
}

export default Footer;