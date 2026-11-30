import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Auth.css';
import axios from 'axios';
import logoDark from '../assets/logo-dark.png';
import { buildApiUrl } from '../utils/api';
import { showAlert } from '../utils/alerts';

function Signup() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { name, email, password, confirmPassword } = formData;

    // Simple validation
    if (!name || !email || !password || !confirmPassword) {
      showAlert('Please fill in all fields.');
      return;
    }

    if (password !== confirmPassword) {
      showAlert('Passwords do not match.');
      return;
    }

    try {
      // Send request to backend
      await axios.post(buildApiUrl('/auth/register'), {
        name: name.trim(),
        email: email.trim(),
        password: password.trim()
      });

      showAlert('Account created successfully!');
      
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      showAlert(err.response?.data?.error || 'Signup failed.');
    }
  };

  return (
    <div className="auth-body">
      <div className="auth-shell">
        <section className="auth-showcase auth-showcase--signup">
          <p className="auth-showcase__eyebrow">Join The Table</p>
          <h1 className="auth-showcase__title">Create your Burger House account and make every visit easier.</h1>
          <p className="auth-showcase__text">
            Save your details, book faster, and keep your orders and feedback connected to one
            personal space.
          </p>
          <div className="auth-showcase__stats">
            <div className="auth-showcase__stat">
              <strong>Smoother Orders</strong>
              <span>Store your account once and use it everywhere in the app.</span>
            </div>
            <div className="auth-showcase__stat">
              <strong>Easy Reservations</strong>
              <span>Reserve your table and keep your plans in one place.</span>
            </div>
          </div>
        </section>

        <section className="auth-container" id="signup-container">
          <div className="auth-brand">
            <img src={logoDark} alt="Burger House Logo" className="logo-auth" />
            <div>
              <p className="auth-brand__eyebrow mb-1">Burger House</p>
              <h2 className="mb-0">Sign Up</h2>
            </div>
          </div>

          <p className="auth-subtitle">Create your account to unlock orders, reservations, and feedback tools.</p>

          <form id="signup-form" onSubmit={handleSubmit}>
            <label className="auth-field">
              <span>Full Name</span>
              <input
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                required
                autoComplete="off"
              />
            </label>
            <label className="auth-field">
              <span>Email</span>
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
                autoComplete="off"
              />
            </label>
            <div className="password-wrapper">
              <label className="auth-field">
                <span>Password</span>
                <input
                  type="password"
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  autoComplete="new-password"
                />
              </label>
            </div>
            <div className="password-wrapper">
              <label className="auth-field">
                <span>Confirm Password</span>
                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="Repeat your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  autoComplete="new-password"
                />
              </label>
            </div>
            <button type="submit" className="main-btn">Sign Up</button>
            <p className="auth-switch">Already have an account? <Link to="/login">Login</Link></p>
          </form>
        </section>
      </div>
    </div>
  );
}

export default Signup;
