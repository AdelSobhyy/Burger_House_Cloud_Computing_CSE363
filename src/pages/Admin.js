import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { getAuthConfig } from '../utils/auth';
import { getSessionUser } from '../utils/session';
import { formatDate, formatDateTime, formatTime12Hour } from '../utils/dateTime';
import { buildApiUrl } from '../utils/api';
import { showAlert } from '../utils/alerts';
import './Admin.css';

const ORDER_STATUSES = ['pending', 'preparing', 'ready', 'delivered', 'cancelled'];

function Admin() {
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState({
    orders: [],
    reservations: [],
    feedback: [],
    users: []
  });
  const [loading, setLoading] = useState(true);
  const sessionUser = getSessionUser();
  const activeOrders = dashboard.orders.filter((order) => order.status !== 'delivered').length;
  const averageRating = dashboard.feedback.length
    ? (
        dashboard.feedback.reduce((sum, entry) => sum + Number(entry.rating || 0), 0) /
        dashboard.feedback.length
      ).toFixed(1)
    : '0.0';
  const resourceLabels = {
    orders: 'order',
    reservations: 'reservation',
    feedback: 'feedback entry',
    users: 'user'
  };

  const handleLogout = async () => {
    if (sessionUser?.email) {
      try {
        await axios.post(buildApiUrl('/auth/logout'), { email: sessionUser.email });
      } catch (err) {
        // Keep logout resilient even if the request fails.
      }
    }

    sessionStorage.removeItem('token');
    navigate('/login');
  };

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const res = await axios.get(buildApiUrl('/admin/dashboard'), getAuthConfig());
      setDashboard(res.data);
    } catch (err) {
      showAlert('We could not load the admin dashboard right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const updateOrderStatus = async (orderId, status) => {
    try {
      await axios.put(
        buildApiUrl(`/admin/orders/${orderId}`),
        { status },
        getAuthConfig()
      );
      showAlert('Order status updated successfully.');
      loadDashboard();
    } catch (err) {
      showAlert(err.response?.data?.error || 'We could not update that order.');
    }
  };

  const deleteItem = async (type, id) => {
    const itemLabel = resourceLabels[type] || 'item';

    try {
      await axios.delete(buildApiUrl(`/admin/${type}/${id}`), getAuthConfig());
      showAlert(`${itemLabel} deleted successfully.`);
      loadDashboard();
    } catch (err) {
      showAlert(err.response?.data?.error || `We could not delete that ${itemLabel}.`);
    }
  };

  return (
    <div className="admin-dashboard py-4">
      <section className="admin-hero mb-4">
        <div className="admin-hero__content">
          <p className="admin-dashboard__eyebrow mb-2">Admin Portal</p>
          <h1 className="admin-hero__title mb-2">Control the full Burger House experience</h1>
          <p className="admin-hero__text mb-0">
            Track orders, monitor reservations, review customer feedback, and keep the team in
            sync from one dashboard.
          </p>
        </div>
        <div className="admin-hero__actions">
          <div className="admin-hero__user">
            <span className="admin-hero__user-label">Signed in as</span>
            <strong>{sessionUser?.email || 'Admin user'}</strong>
          </div>
          <button className="btn admin-btn admin-btn--primary" onClick={loadDashboard}>
            Refresh
          </button>
          <button className="btn admin-btn admin-btn--ghost" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </section>
      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <div className="admin-stat-card h-100">
            <div className="admin-stat-card__label">Team Members</div>
            <div className="admin-stat-card__value">{dashboard.users.length}</div>
            <p className="admin-stat-card__meta mb-0">Accounts currently stored in the system.</p>
          </div>
        </div>
        <div className="col-md-3">
          <div className="admin-stat-card h-100">
            <div className="admin-stat-card__label">Active Orders</div>
            <div className="admin-stat-card__value">{activeOrders}</div>
            <p className="admin-stat-card__meta mb-0">Orders that still need attention.</p>
          </div>
        </div>
        <div className="col-md-3">
          <div className="admin-stat-card h-100">
            <div className="admin-stat-card__label">Reservations</div>
            <div className="admin-stat-card__value">{dashboard.reservations.length}</div>
            <p className="admin-stat-card__meta mb-0">Upcoming bookings in your guest list.</p>
          </div>
        </div>
        <div className="col-md-3">
          <div className="admin-stat-card h-100">
            <div className="admin-stat-card__label">Average Rating</div>
            <div className="admin-stat-card__value">{averageRating}</div>
            <p className="admin-stat-card__meta mb-0">Based on all feedback collected so far.</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="admin-state-card">
          <h3 className="mb-2">Loading dashboard...</h3>
          <p className="mb-0">We are gathering the latest orders, reservations, and customer data.</p>
        </div>
      ) : (
        <>
          <section className="admin-section mb-5">
            <div className="admin-section__header">
              <div>
                <p className="admin-section__eyebrow mb-2">Operations</p>
                <h3 className="mb-1">Orders</h3>
                <p className="mb-0">Review live order details, update status, and remove entries.</p>
              </div>
            </div>
            {dashboard.orders.length === 0 ? (
              <div className="admin-state-card">
                <h4 className="mb-2">No orders found</h4>
                <p className="mb-0">New orders will appear here as soon as customers place them.</p>
              </div>
            ) : (
              <div className="row g-3">
                {dashboard.orders.map((order) => (
                  <div className="col-12" key={order._id}>
                    <article className="admin-panel admin-panel--wide">
                      <div className="admin-panel__head">
                        <div>
                          <span className="admin-chip">{order.status}</span>
                        </div>
                      </div>
                      <div className="d-flex justify-content-between flex-wrap gap-3 mb-3">
                        <div>
                          <h5 className="mb-1">{order.userEmail}</h5>
                          <p className="mb-1 admin-panel__highlight">
                            Total: ${Number(order.total || 0).toFixed(2)}
                          </p>
                          <small>{formatDateTime(order.createdAt)}</small>
                        </div>
                        <div className="admin-order-actions">
                          <select
                            className="form-select admin-select"
                            value={order.status}
                            onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                          >
                            {ORDER_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                          <button
                            className="btn admin-btn admin-btn--danger"
                            onClick={() => deleteItem('orders', order._id)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      <ul className="admin-list mb-3">
                        {order.items.map((item, index) => (
                          <li className="admin-list__item" key={`${order._id}-${index}`}>
                            <span>{item.name} x {item.quantity}</span>
                            <strong>${Number(item.price * item.quantity).toFixed(2)}</strong>
                          </li>
                        ))}
                      </ul>

                      <p className="mb-0">
                        <strong>Notes:</strong> {order.notes || 'No notes added.'}
                      </p>
                    </article>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="admin-section mb-5">
            <div className="admin-section__header">
              <div>
                <p className="admin-section__eyebrow mb-2">Guest Flow</p>
                <h3 className="mb-1">Reservations</h3>
                <p className="mb-0">Keep booking details organized and remove completed records.</p>
              </div>
            </div>
            {dashboard.reservations.length === 0 ? (
              <div className="admin-state-card">
                <h4 className="mb-2">No reservations found</h4>
                <p className="mb-0">Once guests reserve a table, their booking will appear here.</p>
              </div>
            ) : (
              <div className="row g-3">
                {dashboard.reservations.map((reservation) => (
                  <div className="col-md-6" key={reservation._id}>
                    <article className="admin-panel h-100">
                      <div className="d-flex justify-content-between align-items-start gap-3 mb-3">
                        <div>
                          <h5 className="mb-1">{reservation.name}</h5>
                          <p className="mb-1">{reservation.email}</p>
                          <small>{reservation.userEmail}</small>
                        </div>
                        <button
                          className="btn admin-btn admin-btn--danger admin-btn--small"
                          onClick={() => deleteItem('reservations', reservation._id)}
                        >
                          Delete
                        </button>
                      </div>
                      <div className="admin-detail-grid">
                        <div className="admin-detail-card">
                          <span>Date</span>
                          <strong>{formatDate(reservation.date)}</strong>
                        </div>
                        <div className="admin-detail-card">
                          <span>Time</span>
                          <strong>{formatTime12Hour(reservation.time)}</strong>
                        </div>
                        <div className="admin-detail-card">
                          <span>Guests</span>
                          <strong>{reservation.guests}</strong>
                        </div>
                      </div>
                    </article>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="admin-section mb-5">
            <div className="admin-section__header">
              <div>
                <p className="admin-section__eyebrow mb-2">Customer Voice</p>
                <h3 className="mb-1">Feedback</h3>
                <p className="mb-0">Read guest comments and keep the review feed clean.</p>
              </div>
            </div>
            {dashboard.feedback.length === 0 ? (
              <div className="admin-state-card">
                <h4 className="mb-2">No feedback found</h4>
                <p className="mb-0">Customer reviews and ratings will appear here.</p>
              </div>
            ) : (
              <div className="row g-3">
                {dashboard.feedback.map((entry) => (
                  <div className="col-md-6" key={entry._id}>
                    <article className="admin-panel h-100">
                      <div className="d-flex justify-content-between align-items-start gap-3 mb-3">
                        <div>
                          <h5 className="mb-1">{entry.name}</h5>
                          <p className="mb-1">{entry.email}</p>
                          <small>{entry.userEmail}</small>
                        </div>
                        <button
                          className="btn admin-btn admin-btn--danger admin-btn--small"
                          onClick={() => deleteItem('feedback', entry._id)}
                        >
                          Delete
                        </button>
                      </div>
                      <div className="admin-review-score mb-3">{entry.rating} / 5</div>
                      <p className="mb-0">{entry.message}</p>
                    </article>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="admin-section">
            <div className="admin-section__header">
              <div>
                <p className="admin-section__eyebrow mb-2">Accounts</p>
                <h3 className="mb-1">Users</h3>
                <p className="mb-0">Monitor login activity and keep a quick view of account status.</p>
              </div>
            </div>
            {dashboard.users.length === 0 ? (
              <div className="admin-state-card">
                <h4 className="mb-2">No users found</h4>
                <p className="mb-0">Registered user accounts will appear here once created.</p>
              </div>
            ) : (
              <div className="admin-table-wrap">
                <table className="table admin-table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Logged In</th>
                      <th>Last Login</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.users.map((user) => (
                      <tr key={user._id}>
                        <td>{user.email}</td>
                        <td className="text-capitalize">{user.role}</td>
                        <td>{user.isLoggedIn ? 'Yes' : 'No'}</td>
                        <td>{user.lastLogin ? formatDateTime(user.lastLogin) : 'Never'}</td>
                        <td>
                          {user.role === 'admin' ? (
                            <span className="admin-table__badge">Protected</span>
                          ) : (
                            <button
                              className="btn admin-btn admin-btn--danger admin-btn--small"
                              onClick={() => deleteItem('users', user._id)}
                            >
                              Delete
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default Admin;
