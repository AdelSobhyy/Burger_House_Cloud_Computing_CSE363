import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import { getSessionToken, getSessionUser, isAdminUser } from '../utils/session';
import { buildApiUrl } from '../utils/api';

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    const token = getSessionToken();
    if (token) {
      try {
        const decoded = getSessionUser();
        const email = decoded.email;

        // Send logout request to backend
        await axios.post(buildApiUrl('/auth/logout'), { email });
      } catch (err) {
        console.warn('Logout request failed:', err.message);
      }
    }

    // Clear session and redirect
    sessionStorage.removeItem('token');
    navigate('/login');
  };

  const sessionUser = getSessionUser();
  const userDisplayName = sessionUser?.name || sessionUser?.email || '';
  const showAdmin = isAdminUser();
  const collapseClasses = `collapse navbar-collapse justify-content-end${isMenuOpen ? ' show' : ''}`;

  const handleToggleMenu = () => {
    setIsMenuOpen((current) => !current);
  };

  const navLinkClassName = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`;

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark fixed-top">
      <div className="container">
        <Link className="navbar-brand" to="/">
          <span className="navbar-brand__badge">BH</span>
          <span className="navbar-brand__text">
            <span className="navbar-brand__title">Burger House</span>
            <span className="navbar-brand__subtitle">Bold bites, smooth vibe</span>
          </span>
        </Link>
        
        <button 
          className="navbar-toggler" 
          type="button" 
          onClick={handleToggleMenu}
          aria-controls="navbarNav"
          aria-expanded={isMenuOpen}
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className={collapseClasses} id="navbarNav">
          <ul className="navbar-nav">
            <li className="nav-item mx-2">
              <NavLink className={navLinkClassName} to="/">Home</NavLink>
            </li>
            <li className="nav-item mx-2">
              <NavLink className={navLinkClassName} to="/menu">Menu</NavLink>
            </li>
            <li className="nav-item mx-2">
              <NavLink className={navLinkClassName} to="/reservation">Reservation</NavLink>
            </li>
            <li className="nav-item mx-2">
              <NavLink className={navLinkClassName} to="/feedback">Feedback</NavLink>
            </li>
            <li className="nav-item mx-2">
              <NavLink className={navLinkClassName} to="/about">About</NavLink>
            </li>
            <li className="nav-item mx-2">
              <NavLink className={navLinkClassName} to="/contact">Contact Us</NavLink>
            </li>
            <li className="nav-item mx-2">
              <NavLink className={navLinkClassName} to="/profile">Profile</NavLink>
            </li>
            {showAdmin && (
              <li className="nav-item mx-2">
                <NavLink className={navLinkClassName} to="/admin">Admin</NavLink>
              </li>
            )}
            {userDisplayName && (
              <li className="nav-item mx-2 navbar-meta-item">
                <span className="nav-link text-warning navbar-user-email" title={userDisplayName}>{userDisplayName}</span>
              </li>
            )}
            <li className="nav-item mx-2 navbar-meta-item">
              <button 
                className="nav-link btn btn-link navbar-logout" 
                onClick={handleLogout}
                type="button"
              >
                Logout
              </button>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
