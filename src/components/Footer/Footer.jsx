import { Link } from 'react-router-dom'
import { Sparkles, Twitter, Instagram, Linkedin, Github } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Link to="/" className="logo"><span className="logo-mark"><Sparkles size={18} /></span>EventSphere</Link>
          <p className="muted footer-blurb">Discover, save and register for events that matter to you.</p>
          <div className="socials">{[Twitter, Instagram, Linkedin, Github].map((I, i) => <a key={i} href="#!" className="icon-btn" aria-label="Social link"><I size={16} /></a>)}</div>
        </div>
        <div><h4>Explore</h4><Link to="/events">Events</Link><Link to="/gallery">Gallery</Link><Link to="/favorites">Favorites</Link></div>
        <div><h4>Company</h4><Link to="/about">About</Link><Link to="/contact">Contact</Link><Link to="/login">Login</Link></div>
      </div>
      <div className="container footer-bottom">© {new Date().getFullYear()} EventSphere. A frontend training project.</div>
    </footer>
  )
}
