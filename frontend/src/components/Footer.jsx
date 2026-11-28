import { Heart, Instagram, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <Link className="brand footer-brand" to="/"><span className="brand-mark">ॐ</span><span><strong>Sneh Ashram</strong><small>Maharshi Dayanand</small></span></Link>
          <p>Care, learning, and community — rooted in the belief that every person deserves the chance to flourish.</p>
        </div>
        <div><h3>Explore</h3><Link to="/about">Our story</Link><Link to="/programs">Our work</Link><Link to="/events">Community events</Link><Link to="/volunteer">Volunteer with us</Link><Link to="/photo-credits">Photo credits</Link></div>
        <div><h3>Get in touch</h3><span><MapPin size={16} /> India</span><Link to="/contact">Contact the Ashram</Link><a href="https://instagram.com" target="_blank" rel="noreferrer"><Instagram size={16} /> Follow our journey</a></div>
      </div>
      <div className="footer-bottom container"><span>© {new Date().getFullYear()} Maharshi Dayanand Sneh Ashram</span><span>Made with <Heart size={14} fill="currentColor" /> for seva</span><Link to="/admin/login">Admin</Link></div>
    </footer>
  );
}
