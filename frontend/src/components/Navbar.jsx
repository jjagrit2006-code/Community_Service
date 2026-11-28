import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Heart, Menu, X } from "lucide-react";

const links = [
  ["About", "/about"],
  ["Our work", "/programs"],
  ["Events", "/events"],
  ["Contact", "/contact"],
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="nav-wrap container">
        <Link className="brand" to="/" onClick={() => setOpen(false)}>
          <span className="brand-mark">ॐ</span>
          <span><strong>Sneh Ashram</strong><small>Maharshi Dayanand</small></span>
        </Link>
        <button className="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
        <nav className={open ? "main-nav is-open" : "main-nav"} aria-label="Main navigation">
          {links.map(([label, to]) => <NavLink key={to} to={to} onClick={() => setOpen(false)}>{label}</NavLink>)}
          <Link className="button button-small" to="/volunteer" onClick={() => setOpen(false)}>Join our seva <Heart size={15} /></Link>
          <NavLink to="/admin/login" onClick={() => setOpen(false)} style={{ fontSize: '0.8rem', opacity: 0.85 }}>Admin</NavLink>
        </nav>
      </div>
    </header>
  );
}
