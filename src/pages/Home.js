import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import headerImage from '../assets/header.png';
import bannerImage from '../assets/banner-2.png';

const highlights = [
  'Fresh ingredients prepared with care every day',
  'Classic, spicy, and lighter options for every mood',
  'Easy ordering, reservations, and profile management',
  'A warmer, more modern burger experience'
];

const Home = () => {
  return (
    <section className="home-modern">
      <div className="home-modern__hero">
        <div className="home-modern__hero-copy">
          <p className="home-modern__eyebrow">Burger House</p>
          <h1>Big burger flavor, cleaner ordering, and a restaurant vibe that feels alive.</h1>
          <p className="home-modern__lead">
            Discover handcrafted burgers, quick reservations, and a smoother experience from your first click to your final bite.
          </p>
          <div className="home-modern__hero-actions">
            <Link to="/menu" className="btn btn-primary">
              Browse Menu
            </Link>
            <Link to="/reservation" className="btn btn-outline-light">
              Reserve A Table
            </Link>
          </div>
        </div>

        <div className="home-modern__hero-image">
          <img src={headerImage} alt="Burger House signature meal" />
        </div>

        <div className="home-modern__hero-stats">
          <div className="home-modern__stat">
            <span className="home-modern__stat-value">3</span>
            <span className="home-modern__stat-label">Signature burgers ready to order</span>
          </div>
          <div className="home-modern__stat">
            <span className="home-modern__stat-value">Fast</span>
            <span className="home-modern__stat-label">Simple ordering and account flow</span>
          </div>
          <div className="home-modern__stat">
            <span className="home-modern__stat-value">Daily</span>
            <span className="home-modern__stat-label">Fresh preparation and warm service</span>
          </div>
        </div>
      </div>

      <div className="home-modern__grid">
        <article className="home-modern__panel home-modern__panel--story">
          <p className="home-modern__section-tag">Why Burger House</p>
          <h2>Made for cravings that deserve more than a basic meal.</h2>
          <div className="home-modern__story-image">
            <img src={bannerImage} alt="Burger House burger platter" />
          </div>
          <p>
            Burger House brings together bold taste, careful preparation, and a modern restaurant feel.
            Whether you are ordering quickly, planning a table, or coming back for a favorite burger,
            the experience is built to stay simple and satisfying.
          </p>
        </article>

        <article className="home-modern__panel home-modern__panel--highlights">
          <p className="home-modern__section-tag">What You Get</p>
          <h2>A restaurant experience designed around flavor and comfort.</h2>
          <div className="home-modern__highlight-list">
            {highlights.map((item) => (
              <div key={item} className="home-modern__highlight">
                <span className="home-modern__highlight-badge">BH</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </article>
      </div>

      <div className="home-modern__cta">
        <p className="home-modern__section-tag">Start Here</p>
        <h2>Hungry already?</h2>
        <p>
          Explore the menu, customize your order, or book a table and make your next Burger House visit feel easy.
        </p>
        <Link to="/menu" className="btn btn-primary">
          Order Now
        </Link>
      </div>

      <div className="home-modern__footer">
        <p>(c) 2020 Burger House. All rights reserved.</p>
      </div>
    </section>
  );
};

export default Home;
