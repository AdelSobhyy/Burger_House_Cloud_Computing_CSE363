import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Auth.css';
import axios from 'axios';
import logoDark from '../assets/logo-dark.png';
import { buildApiUrl } from '../utils/api';
import { showAlert } from '../utils/alerts';

function Login() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const email = formData.email.trim();
    const password = formData.password.trim();

    if (!email || !password) {
      showAlert('Please fill in all fields.');
      return;
    }

    try {
      const res = await axios.post(buildApiUrl('/auth/login'), {
        email,
        password
      });

      // Save token in sessionStorage
      sessionStorage.setItem('token', res.data.token);

      // Redirect based on role
      navigate(res.data.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      showAlert(err.response?.data?.error || 'Login failed.');
    }
  };

  return (
    <div className="auth-body">
      <div className="auth-shell">
        <section className="auth-showcase">
          <p className="auth-showcase__eyebrow">Welcome Back</p>
          <h1 className="auth-showcase__title">Sign in to keep orders, reservations, and favorites close.</h1>
          <p className="auth-showcase__text">
            Step back into Burger House with quick access to your profile, booking history, and
            latest meals.
          </p>
          <div className="auth-showcase__stats">
            <div className="auth-showcase__stat">
              <strong>Fast Checkout</strong>
              <span>Pick up where you left off in seconds.</span>
            </div>
            <div className="auth-showcase__stat">
              <strong>Table Ready</strong>
              <span>Manage reservations and timing from one place.</span>
            </div>
          </div>
        </section>

        <section className="auth-container" id="login-container">
          <div className="auth-brand">
            <img src={logoDark} alt="Burger House Logo" className="logo-auth" />
            <div>
              <p className="auth-brand__eyebrow mb-1">Burger House</p>
              <h2 className="mb-0">Login</h2>
            </div>
          </div>

          <p className="auth-subtitle">Use your account details to continue to the dashboard.</p>

          <form id="login-form" onSubmit={handleSubmit}>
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
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  autoComplete="new-password"
                />
              </label>
            </div>
            <button type="submit" className="main-btn">Login</button>
            <p className="auth-switch">Don't have an account? <Link to="/signup">Sign Up</Link></p>
          </form>
        </section>
      </div>
    </div>
  );
}

export default Login;
