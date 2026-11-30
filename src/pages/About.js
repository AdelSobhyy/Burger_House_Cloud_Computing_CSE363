import React from 'react';
import './About.css';
import bannerOne from '../assets/banner-1.png';
import eventImage from '../assets/event.png';

const values = [
  {
    title: 'Quality First',
    description: 'We use carefully selected ingredients and build every burger to feel premium from the first bite.'
  },
  {
    title: 'Fresh Every Time',
    description: 'Our kitchen focuses on fresh preparation, bold flavor, and consistent standards throughout the day.'
  },
  {
    title: 'People Matter',
    description: 'From quick lunches to family dinners, we design each experience around comfort, speed, and warm service.'
  },
  {
    title: 'Smarter Sourcing',
    description: 'We keep improving how we source ingredients and package meals with a more responsible mindset.'
  }
];

const highlights = [
  'Signature burgers with rich, satisfying flavor',
  'Vegetarian and lighter options for different tastes',
  'Fresh ingredients prepared with care each day',
  'Fast service without sacrificing quality'
];

function About() {
  return (
    <section className="about-modern">
      <div className="about-modern__hero">
        <div className="about-modern__hero-copy">
          <p className="about-modern__eyebrow">About Burger House</p>
          <h2>Built for people who want bold flavor and a place that feels alive.</h2>
          <p className="about-modern__lead">
            Burger House started with a simple goal: serve memorable burgers in a space where quality,
            energy, and hospitality all feel intentional.
          </p>
        </div>

        <div className="about-modern__hero-image">
          <img src={eventImage} alt="Burger House restaurant interior and food" />
        </div>

        <div className="about-modern__stats">
          <div className="about-modern__stat">
            <span className="about-modern__stat-value">2020</span>
            <span className="about-modern__stat-label">Founded</span>
          </div>
          <div className="about-modern__stat">
            <span className="about-modern__stat-value">100%</span>
            <span className="about-modern__stat-label">Freshly prepared mindset</span>
          </div>
          <div className="about-modern__stat">
            <span className="about-modern__stat-value">4</span>
            <span className="about-modern__stat-label">Core values behind every order</span>
          </div>
        </div>
      </div>

      <div className="about-modern__grid">
        <article className="about-modern__panel about-modern__panel--story">
          <p className="about-modern__panel-tag">Our Story</p>
          <h3>More than burgers, we create a full experience.</h3>
          <div className="about-modern__story-image">
            <img src={bannerOne} alt="Burger House featured burger presentation" />
          </div>
          <p>
            We believe great food should feel exciting, dependable, and worth coming back for.
            That means juicy burgers, balanced ingredients, and a menu built for both classic cravings
            and adventurous moods.
          </p>
          <p>
            Every order is a chance to deliver something that feels fresh, comforting, and genuinely enjoyable.
            We care about the details because guests notice the details.
          </p>
        </article>

        <article className="about-modern__panel about-modern__panel--mission">
          <p className="about-modern__panel-tag">Our Mission</p>
          <h3>Serve the kind of meal people remember.</h3>
          <p>
            Our mission is to combine strong ingredients, careful preparation, and friendly service
            into a burger experience that feels modern, satisfying, and consistent every time.
          </p>
        </article>
      </div>

      <section className="about-modern__values">
        <div className="about-modern__section-head">
          <p className="about-modern__eyebrow">What Guides Us</p>
          <h3>The values behind the kitchen</h3>
        </div>

        <div className="about-modern__value-grid">
          {values.map((value) => (
            <article key={value.title} className="about-modern__value-card">
              <h4>{value.title}</h4>
              <p>{value.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="about-modern__choose">
        <div className="about-modern__choose-copy">
          <p className="about-modern__eyebrow">Why Guests Choose Us</p>
          <h3>We focus on taste, comfort, and consistency.</h3>
          <p>
            Whether you are stopping by for a quick bite, meeting friends, or ordering something satisfying
            after a long day, Burger House is designed to deliver flavor with personality.
          </p>
        </div>

        <div className="about-modern__highlight-list">
          {highlights.map((item) => (
            <div key={item} className="about-modern__highlight">
              <span className="about-modern__highlight-badge">BH</span>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="about-modern__cta">
        <p className="about-modern__eyebrow">Join Us</p>
        <h3>Visit Burger House and taste what makes us different.</h3>
        <p>
          We are here to serve burgers that feel crafted, modern, and worth sharing.
        </p>
      </section>
    </section>
  );
}

export default About;
