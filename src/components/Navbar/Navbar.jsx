import { useState, useEffect } from 'react'

import {
  NavLink,
  Link,
  useLocation
} from 'react-router-dom'

import {
  Menu,
  X,
  Sun,
  Moon,
  Heart,
  Sparkles,
  LogOut,
  User,
  Shield,
  Ticket
} from 'lucide-react'

import { useApp } from '../../context/AppContext.jsx'
import useScrolled from '../../hooks/useScrolled.js'


const links = [
  ['/', 'Home'],
  ['/events', 'Events'],
  ['/about', 'About'],
  ['/gallery', 'Gallery'],
  ['/contact', 'Contact']
]


export default function Navbar() {

  const [open, setOpen] = useState(false)

  const scrolled = useScrolled()

  const {
    theme,
    toggleTheme,
    favorites,
    user,
    isAuthenticated,
    logout
  } = useApp()

  const { pathname } = useLocation()


  // ==================== CLOSE MOBILE MENU ====================

  useEffect(() => {
    setOpen(false)
  }, [pathname])


  // ==================== PREVENT BODY SCROLL ====================

  useEffect(() => {

    document.body.style.overflow =
      open ? 'hidden' : ''

    return () => {
      document.body.style.overflow = ''
    }

  }, [open])


  // ==================== LOGOUT ====================

  const handleLogout = () => {

    logout()

    setOpen(false)

  }


  return (

    <header
      className={`navbar ${
        scrolled ? 'navbar-compact' : ''
      }`}
    >

      <div className="container navbar-inner">


        {/* ==================== LOGO ==================== */}

        <Link
          to="/"
          className="logo"
          aria-label="EventSphere home"
        >

          <span className="logo-mark">
            <Sparkles size={18} />
          </span>

          EventSphere

        </Link>


        {/* ==================== NAVIGATION ==================== */}

        <nav
          className={`nav-links ${
            open ? 'open' : ''
          }`}
          aria-label="Main"
        >


          {/* ==================== MAIN LINKS ==================== */}

          {links.map(
            ([to, label]) => (

              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className="nav-link"
              >

                {label}

              </NavLink>

            )
          )}


          {/* ==================== FAVORITES ==================== */}

          <NavLink
            to="/favorites"
            className="nav-link nav-fav"
          >

            <Heart size={16} />

            Favorites

            {favorites.length > 0 && (

              <span className="badge-count">
                {favorites.length}
              </span>

            )}

          </NavLink>


          {/* ==================== AUTH ==================== */}

          {isAuthenticated ? (

            <>


              {/* ==================== ADMIN ==================== */}

              {user?.role === 'admin' && (

                <NavLink
                  to="/admin"
                  className="nav-link"
                >

                  <Shield size={16} />

                  Admin

                </NavLink>

              )}


              {/* ==================== PROFILE ==================== */}

              <Link
                to="/profile"
                className="nav-link"
              >

                <User size={16} />

                {user?.name || 'Profile'}

              </Link>


              {/* ==================== MY REGISTRATIONS ==================== */}

<Link
  to="/my-registrations"
  className="nav-link"
  style={{ whiteSpace: "nowrap" }}
>
  My Registrations
</Link>
              {/* ==================== LOGOUT ==================== */}

              <button
                type="button"
                onClick={handleLogout}
                className="btn btn-primary btn-sm nav-login"
              >

                <LogOut size={16} />

                Logout

              </button>

            </>

          ) : (


            /* ==================== LOGIN ==================== */

            <Link
              to="/login"
              className="btn btn-primary btn-sm nav-login"
            >

              Login

            </Link>

          )}

        </nav>


        {/* ==================== ACTIONS ==================== */}

        <div className="nav-actions">


          {/* ==================== THEME ==================== */}

          <button
            className="icon-btn"
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
          >

            {theme === 'dark'
              ? <Sun size={18} />
              : <Moon size={18} />
            }

          </button>


          {/* ==================== MOBILE MENU ==================== */}

          <button
            className="icon-btn menu-btn"
            onClick={() =>
              setOpen((o) => !o)
            }
            aria-label={
              open
                ? 'Close menu'
                : 'Open menu'
            }
            aria-expanded={open}
          >

            {open
              ? <X size={20} />
              : <Menu size={20} />
            }

          </button>

        </div>

      </div>


      {/* ==================== MOBILE BACKDROP ==================== */}

      {open && (

        <div
          className="nav-backdrop"
          onClick={() => setOpen(false)}
        />

      )}

    </header>

  )
}