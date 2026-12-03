import { FaFacebookF, FaInstagram, FaLinkedinIn } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';
import { MdOutlineEmail } from 'react-icons/md';

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-top">
          <div>
            <h3>BuildMart</h3>
            <p>Your trusted source for premium building materials and construction supplies since 1995.</p>
            <div className="socials">
              <a href="#/" aria-label="Facebook">
                <FaFacebookF />
              </a>
              <a href="#/" aria-label="Twitter">
                <FaXTwitter />
              </a>
              <a href="#/" aria-label="Instagram">
                <FaInstagram />
              </a>
              <a href="#/" aria-label="LinkedIn">
                <FaLinkedinIn />
              </a>
            </div>
          </div>

          <div>
            <h3>Quick Links</h3>
            <a href="#/">About Us</a>
            <a href="#/">Products</a>
            <a href="#/">Delivery Info</a>
            <a href="#/">Returns Policy</a>
          </div>

          <div>
            <h3>Customer Service</h3>
            <a href="#/">Contact Us</a>
            <a href="#/">FAQs</a>
            <a href="#/">Shipping & Tracking</a>
            <a href="#/">Privacy Policy</a>
          </div>

          <div>
            <h3>Newsletter</h3>
            <p>Subscribe for updates and exclusive deals.</p>
            <div className="newsletter">
              <input type="email" placeholder="Your email" />
              <button aria-label="Subscribe">
                <MdOutlineEmail />
              </button>
            </div>
          </div>
        </div>

        <div className="contacts">
          <div>
            <h4>Phone</h4>
            <p>1-800-BUILD-MART</p>
          </div>
          <div>
            <h4>Email</h4>
            <p>support@buildmart.com</p>
          </div>
          <div>
            <h4>Address</h4>
            <p>123 Construction Ave, Builder City, BC 12345</p>
          </div>
        </div>

        <p className="copyright">© 2026 BuildMart. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;
