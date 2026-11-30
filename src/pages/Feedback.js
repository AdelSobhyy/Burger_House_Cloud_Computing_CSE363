import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './Feedback.css';
import { getAuthConfig, getToken } from '../utils/auth';
import { buildApiUrl } from '../utils/api';
import { showAlert } from '../utils/alerts';

const RATING_OPTIONS = [5, 4, 3, 2, 1];

const renderStars = (rating) => 'Rating '.concat(String(rating || 0), '/5');

function Feedback() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
    rating: 5
  });
  const [feedbackList, setFeedbackList] = useState([]);
  const [editingFeedbackId, setEditingFeedbackId] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    email: '',
    message: '',
    rating: 5
  });
  const averageRating = feedbackList.length
    ? (feedbackList.reduce((sum, feedback) => sum + Number(feedback.rating || 0), 0) / feedbackList.length).toFixed(1)
    : '0.0';

  const loadFeedback = async () => {
    try {
      const res = await axios.get(buildApiUrl('/feedback/mine'), getAuthConfig());
      setFeedbackList(res.data);
    } catch (err) {
      showAlert('We could not load your feedback history right now.');
    }
  };

  useEffect(() => {
    if (getToken()) {
      loadFeedback();
    }
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleEditChange = (e) => {
    setEditFormData({ ...editFormData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(buildApiUrl('/feedback/new'), formData, getAuthConfig());
      showAlert('Thank you for your feedback!');
      setFormData({ name: '', email: '', message: '', rating: 5 });
      loadFeedback();
    } catch (err) {
      showAlert(err.response?.data?.error || 'Failed to send feedback. Please try again.');
    }
  };

  const startEditing = (feedback) => {
    setEditingFeedbackId(feedback._id);
    setEditFormData({
      name: feedback.name || '',
      email: feedback.email || '',
      message: feedback.message || '',
      rating: feedback.rating || 5
    });
  };

  const saveFeedback = async (feedbackId) => {
    try {
      await axios.put(
        buildApiUrl(`/feedback/${feedbackId}`),
        editFormData,
        getAuthConfig()
      );
      setEditingFeedbackId(null);
      showAlert('Your feedback was updated successfully.');
      loadFeedback();
    } catch (err) {
      showAlert(err.response?.data?.error || 'We could not update that feedback.');
    }
  };

  const deleteFeedback = async (feedbackId) => {
    try {
      await axios.delete(buildApiUrl(`/feedback/${feedbackId}`), getAuthConfig());
      showAlert('Your feedback was deleted successfully.');
      loadFeedback();
    } catch (err) {
      showAlert(err.response?.data?.error || 'We could not delete that feedback.');
    }
  };

  return (
    <section className="feedback-page" id="feedback">
      <div className="section__container feedback__container">
        <div className="feedback-hero">
          <div className="feedback-hero__copy">
            <p className="feedback-hero__eyebrow">Guest Experience</p>
            <h2 className="feedback-hero__title">Tell Burger House how your last order felt.</h2>
            <p className="feedback-hero__description">
              Share the details that matter most to you, from flavor and freshness to service and delivery.
            </p>
          </div>

          <div className="feedback-hero__stats">
            <div className="feedback-stat">
              <span className="feedback-stat__value">{feedbackList.length}</span>
              <span className="feedback-stat__label">Feedback Entries</span>
            </div>
            <div className="feedback-stat">
              <span className="feedback-stat__value">{averageRating}</span>
              <span className="feedback-stat__label">Average Rating</span>
            </div>
            <div className="feedback-stat">
              <span className="feedback-stat__value">{Number(formData.rating)}</span>
              <span className="feedback-stat__label">Current Rating</span>
            </div>
          </div>
        </div>

        <div className="feedback-layout">
          <div className="feedback-panel feedback-panel--form">
            <div className="feedback-panel__header">
              <p className="feedback-panel__eyebrow">Write A Review</p>
              <h3 className="feedback-panel__title">Send us feedback</h3>
            </div>

            <form id="feedback-form" onSubmit={handleSubmit}>
              <div className="feedback-field-grid">
                <div className="feedback-field">
                  <label htmlFor="feedback-name">Your Name</label>
                  <input
                    id="feedback-name"
                    type="text"
                    name="name"
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="feedback-field">
                  <label htmlFor="feedback-email">Email Address</label>
                  <input
                    id="feedback-email"
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="feedback-field">
                <label htmlFor="feedback-message">Your Feedback</label>
                <textarea
                  id="feedback-message"
                  name="message"
                  placeholder="Tell us what stood out and what we can improve."
                  rows="6"
                  value={formData.message}
                  onChange={handleChange}
                  required
                ></textarea>
              </div>

              <div className="feedback-field">
                <label htmlFor="feedback-rating">Rating</label>
                <select id="feedback-rating" name="rating" value={formData.rating} onChange={handleChange}>
                  {RATING_OPTIONS.map((n) => (
                    <option key={n} value={n}>{n} Star{n > 1 ? 's' : ''}</option>
                  ))}
                </select>
              </div>

              <div className="feedback-form__footer">
                <div className="feedback-rating-preview">
                  <span className="feedback-rating-preview__stars">{renderStars(formData.rating)}</span>
                  <span className="feedback-rating-preview__text">{formData.rating}/5 selected</span>
                </div>
                <button type="submit">Send Feedback</button>
              </div>
            </form>
          </div>

          <div className="feedback-panel feedback-panel--list">
            <div className="feedback-panel__header">
              <p className="feedback-panel__eyebrow">History</p>
              <h3 className="feedback-panel__title">My feedback</h3>
            </div>

            {feedbackList.length === 0 ? (
              <div className="feedback-empty">
                <div className="feedback-empty__icon">5</div>
                <h4>No feedback yet</h4>
                <p>Your reviews will appear here after you submit your first one.</p>
              </div>
            ) : (
              <div className="feedback-list">
                {feedbackList.map((feedback) => (
                  <article key={feedback._id} className="feedback-card">
                    <div className="feedback-card__top">
                      <div>
                        <h4>{feedback.name}</h4>
                        <p className="feedback-card__email">{feedback.email}</p>
                      </div>
                      <div className="feedback-card__rating">
                        <span className="feedback-card__stars">{renderStars(feedback.rating)}</span>
                        <span className="feedback-card__score">{feedback.rating}/5</span>
                      </div>
                    </div>

                    {editingFeedbackId === feedback._id ? (
                      <div className="feedback-edit">
                        <input
                          className="form-control"
                          name="name"
                          value={editFormData.name}
                          onChange={handleEditChange}
                        />
                        <input
                          className="form-control"
                          name="email"
                          value={editFormData.email}
                          onChange={handleEditChange}
                        />
                        <textarea
                          className="form-control"
                          rows="4"
                          name="message"
                          value={editFormData.message}
                          onChange={handleEditChange}
                        />
                        <select
                          className="form-select"
                          name="rating"
                          value={editFormData.rating}
                          onChange={handleEditChange}
                        >
                          {RATING_OPTIONS.map((n) => (
                            <option key={n} value={n}>{n} Star{n > 1 ? 's' : ''}</option>
                          ))}
                        </select>
                        <div className="feedback-card__actions">
                          <button type="button" className="btn btn-success" onClick={() => saveFeedback(feedback._id)}>
                            Save
                          </button>
                          <button type="button" className="btn btn-secondary" onClick={() => setEditingFeedbackId(null)}>
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="feedback-card__message">{feedback.message}</p>
                        <div className="feedback-card__actions">
                          <button type="button" className="btn btn-warning" onClick={() => startEditing(feedback)}>
                            Edit
                          </button>
                          <button type="button" className="btn btn-danger" onClick={() => deleteFeedback(feedback._id)}>
                            Delete
                          </button>
                        </div>
                      </>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Feedback;
