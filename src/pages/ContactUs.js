import React from 'react';
import '../styles/ContactUs.css';
import logoWhite from '../assets/logo-white.png';
import footerImage from '../assets/footer-bg.png';

const contactCards = [
  {
    title: 'Visit Us',
    value: 'Cairo Festival City Mall',
    note: 'Drop by for dine-in, pickup, or your next burger craving.'
  },
  {
    title: 'Email Us',
    value: 'info@burgerhouse.com',
    href: 'mailto:info@burgerhouse.com',
    note: 'Reach out for support, partnerships, or general questions.'
  },
  {
    title: 'Working Hours',
    value: 'Daily 11:00 AM - 12:00 AM',
    note: 'Fresh orders, quick service, and late-night burger energy.'
  }
];

const socialLinks = [
  { label: 'Facebook', href: 'https://www.facebook.com/' },
  { label: 'Instagram', href: 'https://www.instagram.com/' },
  { label: 'WhatsApp', href: 'https://www.whatsapp.com/' }
];

const ContactUs = () => {
  return (
    <section className="contact-modern" id="contact">
      <div className="contact-modern__hero">
        <div className="contact-modern__hero-copy">
          <p className="contact-modern__eyebrow">Contact Burger House</p>
          <h2>Let&apos;s talk burgers, bookings, and anything in between.</h2>
          <p className="contact-modern__lead">
            Whether you want to ask a question, plan a visit, or connect with our team,
            we are always happy to hear from you.
          </p>
        </div>

        <div className="contact-modern__brand-card">
          <img src={logoWhite} alt="Burger House logo" />
          <h3>Burger House</h3>
          <p>Bold flavor, warm service, and a modern burger experience built around real guests.</p>
          <div className="contact-modern__brand-photo">
            <img src={footerImage} alt="Burger House dining atmosphere" />
          </div>
        </div>
      </div>

      <div className="contact-modern__cards">
        {contactCards.map((card) => (
          <article key={card.title} className="contact-modern__card">
            <p className="contact-modern__card-label">{card.title}</p>
            {card.href ? (
              <a href={card.href} className="contact-modern__card-value">
                {card.value}
              </a>
            ) : (
              <p className="contact-modern__card-value">{card.value}</p>
            )}
            <p className="contact-modern__card-note">{card.note}</p>
          </article>
        ))}
      </div>

      <div className="contact-modern__grid">
        <article className="contact-modern__panel">
          <p className="contact-modern__panel-tag">Why Reach Out</p>
          <h3>We keep communication simple, friendly, and fast.</h3>
          <p>
            Our team is here to help with reservations, general support, special requests,
            and anything else that makes your Burger House experience smoother.
          </p>
          <p>
            If you have feedback, an idea, or a question before placing your next order,
            send it our way and we will do our best to help.
          </p>
        </article>

        <aside className="contact-modern__panel contact-modern__panel--social">
          <p className="contact-modern__panel-tag">Stay Connected</p>
          <h3>Follow Burger House online</h3>
          <div className="contact-modern__socials">
            {socialLinks.map((link) => (
              <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">
                <span className="contact-modern__social-badge">BH</span>
                <span>{link.label}</span>
              </a>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
};

export default ContactUs;
