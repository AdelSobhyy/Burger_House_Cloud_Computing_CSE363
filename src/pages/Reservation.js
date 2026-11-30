import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './Reservation.css';
import { getAuthConfig, getToken } from '../utils/auth';
import { formatDate, formatTime12Hour } from '../utils/dateTime';
import { buildApiUrl } from '../utils/api';
import { showAlert } from '../utils/alerts';
import reservationBg1 from '../assets/reservation-bg-1.png';
import reservationBg2 from '../assets/reservation-bg-2.png';

const INVALID_DATE_MESSAGE = 'Reservation date cannot be before today.';
const INVALID_TIME_MESSAGE = 'Reservation time cannot be before the current time for today.';

const isPastReservationDate = (value) => {
  if (!value) {
    return false;
  }

  const selectedDate = new Date(value);

  if (Number.isNaN(selectedDate.getTime())) {
    return false;
  }

  selectedDate.setHours(0, 0, 0, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return selectedDate < today;
};

const isTodayDate = (value) => {
  if (!value) {
    return false;
  }

  const selectedDate = new Date(value);

  if (Number.isNaN(selectedDate.getTime())) {
    return false;
  }

  selectedDate.setHours(0, 0, 0, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return selectedDate.getTime() === today.getTime();
};

const getCurrentTimeValue = () => {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
};

const isPastTimeForSelectedDate = (dateValue, timeValue) => {
  if (!dateValue || !timeValue || !isTodayDate(dateValue)) {
    return false;
  }

  return timeValue < getCurrentTimeValue();
};

function Reservation() {
  const today = new Date().toISOString().split('T')[0];
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    date: '',
    time: '',
    guests: ''
  });
  const [reservations, setReservations] = useState([]);
  const [editingReservationId, setEditingReservationId] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    email: '',
    date: '',
    time: '',
    guests: ''
  });
  const [dateError, setDateError] = useState('');
  const [timeError, setTimeError] = useState('');
  const [editDateError, setEditDateError] = useState('');
  const [editTimeError, setEditTimeError] = useState('');

  const loadReservations = async () => {
    try {
      const res = await axios.get(buildApiUrl('/reservation/mine'), getAuthConfig());
      setReservations(res.data);
    } catch (err) {
      showAlert('We could not load your reservations right now.');
    }
  };

  useEffect(() => {
    if (getToken()) {
      loadReservations();
    }
  }, []);

  const handleChange = (e) => {
    const nextFormData = { ...formData, [e.target.name]: e.target.value };
    setFormData(nextFormData);

    if (e.target.name === 'date' && isPastReservationDate(e.target.value)) {
      setDateError(INVALID_DATE_MESSAGE);
    } else if (e.target.name === 'date') {
      setDateError('');
    }

    if (
      (e.target.name === 'time' && isPastTimeForSelectedDate(nextFormData.date, e.target.value)) ||
      (e.target.name === 'date' && isPastTimeForSelectedDate(e.target.value, nextFormData.time))
    ) {
      setTimeError(INVALID_TIME_MESSAGE);
    } else if (e.target.name === 'time' || e.target.name === 'date') {
      setTimeError('');
    }
  };

  const handleEditChange = (e) => {
    const nextEditFormData = { ...editFormData, [e.target.name]: e.target.value };
    setEditFormData(nextEditFormData);

    if (e.target.name === 'date' && isPastReservationDate(e.target.value)) {
      setEditDateError(INVALID_DATE_MESSAGE);
    } else if (e.target.name === 'date') {
      setEditDateError('');
    }

    if (
      (e.target.name === 'time' && isPastTimeForSelectedDate(nextEditFormData.date, e.target.value)) ||
      (e.target.name === 'date' && isPastTimeForSelectedDate(e.target.value, nextEditFormData.time))
    ) {
      setEditTimeError(INVALID_TIME_MESSAGE);
    } else if (e.target.name === 'time' || e.target.name === 'date') {
      setEditTimeError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isPastReservationDate(formData.date)) {
      setDateError(INVALID_DATE_MESSAGE);
      return;
    }

    if (isPastTimeForSelectedDate(formData.date, formData.time)) {
      setTimeError(INVALID_TIME_MESSAGE);
      return;
    }

    try {
      await axios.post(buildApiUrl('/reservation/new'), formData, getAuthConfig());
      showAlert('Your table is reserved! Thank you.');
      setDateError('');
      setTimeError('');
      setFormData({ name: '', email: '', date: '', time: '', guests: '' });
      loadReservations();
    } catch (err) {
      showAlert(err.response?.data?.error || 'Reservation failed. Please try again.');
    }
  };

  const startEditing = (reservation) => {
    setEditingReservationId(reservation._id);
    setEditDateError('');
    setEditTimeError('');
    setEditFormData({
      name: reservation.name || '',
      email: reservation.email || '',
      date: reservation.date ? reservation.date.split('T')[0] : '',
      time: reservation.time || '',
      guests: reservation.guests || ''
    });
  };

  const saveReservation = async (reservationId) => {
    if (isPastReservationDate(editFormData.date)) {
      setEditDateError(INVALID_DATE_MESSAGE);
      return;
    }

    if (isPastTimeForSelectedDate(editFormData.date, editFormData.time)) {
      setEditTimeError(INVALID_TIME_MESSAGE);
      return;
    }

    try {
      await axios.put(
        buildApiUrl(`/reservation/${reservationId}`),
        editFormData,
        getAuthConfig()
      );
      setEditingReservationId(null);
      setEditDateError('');
      setEditTimeError('');
      showAlert('Your reservation was updated successfully.');
      loadReservations();
    } catch (err) {
      showAlert(err.response?.data?.error || 'We could not update that reservation.');
    }
  };

  const deleteReservation = async (reservationId) => {
    try {
      await axios.delete(buildApiUrl(`/reservation/${reservationId}`), getAuthConfig());
      showAlert('Your reservation was deleted successfully.');
      loadReservations();
    } catch (err) {
      showAlert(err.response?.data?.error || 'We could not delete that reservation.');
    }
  };

  return (
    <section className="reservation-modern" id="reserve">
      <div className="section__container reservation__container">
        <div className="reservation-modern__hero">
          <div className="reservation-modern__hero-copy">
            <p className="reservation-modern__eyebrow">Table Booking</p>
            <h2>Reserve your table with a smoother, more polished booking flow.</h2>
            <p className="reservation-modern__lead">
              Plan your next Burger House visit in seconds, then manage your bookings whenever plans change.
            </p>
          </div>

          <div className="reservation-modern__hero-stats">
            <div className="reservation-modern__stat">
              <span className="reservation-modern__stat-value">{reservations.length}</span>
              <span className="reservation-modern__stat-label">Upcoming Reservations</span>
            </div>
            <div className="reservation-modern__stat">
              <span className="reservation-modern__stat-value">{formData.guests || 0}</span>
              <span className="reservation-modern__stat-label">Guests Selected</span>
            </div>
            <div className="reservation-modern__stat">
              <span className="reservation-modern__stat-value">
                {formData.time ? formatTime12Hour(formData.time) : '--:--'}
              </span>
              <span className="reservation-modern__stat-label">Preferred Time</span>
            </div>
          </div>
        </div>

        <div className="reservation-modern__layout">
          <div className="reservation-modern__form-panel">
            <div className="reservation-modern__section-head">
              <p className="reservation-modern__eyebrow">Book A Table</p>
              <h3>Reservation form</h3>
            </div>

            <form id="reservation-form" onSubmit={handleSubmit}>
              <div className="reservation-modern__field-grid">
                <input
                  type="text"
                  name="name"
                  placeholder="Name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
                <input
                  type="email"
                  name="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="reservation-modern__field-grid reservation-modern__field-grid--triple">
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  min={today}
                  required
                />
                <input
                  type="time"
                  name="time"
                  value={formData.time}
                  onChange={handleChange}
                  min={isTodayDate(formData.date) ? getCurrentTimeValue() : undefined}
                  required
                />
                <input
                  type="number"
                  name="guests"
                  placeholder="Guests"
                  value={formData.guests}
                  onChange={handleChange}
                  required
                />
              </div>
              {dateError && <p className="reservation-modern__error">{dateError}</p>}
              {timeError && <p className="reservation-modern__error">{timeError}</p>}
              <button type="submit">Find Table</button>
            </form>
          </div>

          <aside className="reservation-modern__info-panel">
            <p className="reservation-modern__eyebrow">Dining Notes</p>
            <h3>Plan a better visit</h3>
            <div className="reservation-modern__info-list">
              <div className="reservation-modern__info-item">
                <span className="reservation-modern__info-badge">1</span>
                <p>Choose a date and time that fits your plan and update it later if needed.</p>
              </div>
              <div className="reservation-modern__info-item">
                <span className="reservation-modern__info-badge">2</span>
                <p>Keep your contact details accurate so your booking stays easy to manage.</p>
              </div>
              <div className="reservation-modern__info-item">
                <span className="reservation-modern__info-badge">3</span>
                <p>Review your reservation history below to edit or cancel any upcoming table.</p>
              </div>
            </div>
          </aside>
        </div>

        <div className="reservation-modern__history-panel">
          <div className="reservation-modern__section-head">
            <p className="reservation-modern__eyebrow">Reservation History</p>
            <h3>My reservations</h3>
          </div>

          {reservations.length === 0 ? (
            <div className="reservation-modern__empty">
              <div className="reservation-modern__empty-icon">BH</div>
              <h4>No reservations yet</h4>
              <p>Your upcoming bookings will appear here after you reserve a table.</p>
            </div>
          ) : (
            <div className="reservation-modern__history-grid">
              {reservations.map((reservation) => (
                <article key={reservation._id} className="reservation-modern__history-card">
                  {editingReservationId === reservation._id ? (
                    <>
                      <div className="reservation-modern__field-grid">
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
                      </div>
                      <div className="reservation-modern__field-grid reservation-modern__field-grid--triple">
                        <input
                          className="form-control"
                          type="date"
                          name="date"
                          value={editFormData.date}
                          onChange={handleEditChange}
                          min={today}
                        />
                        <input
                          className="form-control"
                          type="time"
                          name="time"
                          value={editFormData.time}
                          onChange={handleEditChange}
                          min={isTodayDate(editFormData.date) ? getCurrentTimeValue() : undefined}
                        />
                        <input
                          className="form-control"
                          type="number"
                          name="guests"
                          value={editFormData.guests}
                          onChange={handleEditChange}
                        />
                      </div>
                      {editDateError && <p className="reservation-modern__error">{editDateError}</p>}
                      {editTimeError && <p className="reservation-modern__error">{editTimeError}</p>}
                      <div className="reservation-modern__history-actions">
                        <button type="button" className="btn btn-success" onClick={() => saveReservation(reservation._id)}>
                          Save
                        </button>
                        <button type="button" className="btn btn-secondary" onClick={() => setEditingReservationId(null)}>
                          Cancel
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="reservation-modern__history-top">
                        <div>
                          <h4>{reservation.name}</h4>
                          <p>{reservation.email}</p>
                        </div>
                        <span className="reservation-modern__guests">{reservation.guests} Guests</span>
                      </div>
                      <div className="reservation-modern__details">
                        <div className="reservation-modern__detail">
                          <span>Date</span>
                          <strong>{formatDate(reservation.date)}</strong>
                        </div>
                        <div className="reservation-modern__detail">
                          <span>Time</span>
                          <strong>{formatTime12Hour(reservation.time)}</strong>
                        </div>
                      </div>
                      <div className="reservation-modern__history-actions">
                        <button type="button" className="btn btn-warning" onClick={() => startEditing(reservation)}>
                          Edit
                        </button>
                        <button type="button" className="btn btn-danger" onClick={() => deleteReservation(reservation._id)}>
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
      <img src={reservationBg1} alt="reservation" className="reservation__bg-1" />
      <img src={reservationBg2} alt="reservation" className="reservation__bg-2" />
    </section>
  );
}

export default Reservation;
