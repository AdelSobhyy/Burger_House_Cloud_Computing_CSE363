import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { getAuthConfig } from '../utils/auth';
import { formatDateTime } from '../utils/dateTime';
import { buildApiUrl } from '../utils/api';
import { showAlert } from '../utils/alerts';
import './Profile.css';

function Profile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState({ name: '', email: '', role: '', lastLogin: null });
  const [updateForm, setUpdateForm] = useState({
    name: '',
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: ''
  });
  const [deleteForm, setDeleteForm] = useState({
    password: '',
    reason: ''
  });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [confirmDeleteText, setConfirmDeleteText] = useState('');

  const loadProfile = async () => {
    try {
      const res = await axios.get(buildApiUrl('/auth/me'), getAuthConfig());
      setProfile(res.data);
      setUpdateForm((current) => ({ ...current, name: res.data.name || '', email: res.data.email }));
    } catch (err) {
      showAlert('We could not load your profile right now.');
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleUpdateChange = (e) => {
    setUpdateForm({ ...updateForm, [e.target.name]: e.target.value });
  };

  const handleDeleteChange = (e) => {
    setDeleteForm({ ...deleteForm, [e.target.name]: e.target.value });
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();

    if (updateForm.newPassword && updateForm.newPassword !== updateForm.confirmNewPassword) {
      showAlert('New password and confirmation do not match.');
      return;
    }

    try {
      const payload = {
        name: updateForm.name.trim(),
        email: updateForm.email.trim(),
        currentPassword: updateForm.currentPassword,
        newPassword: updateForm.newPassword.trim()
      };

      const res = await axios.put(buildApiUrl('/auth/me'), payload, getAuthConfig());
      sessionStorage.setItem('token', res.data.token);
      setProfile(res.data.user);
      setUpdateForm((current) => ({
        ...current,
        name: res.data.user.name || '',
        email: res.data.user.email,
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: ''
      }));
      showAlert('Your profile was updated successfully.');
    } catch (err) {
      showAlert(err.response?.data?.error || 'We could not update your profile.');
    }
  };

  const handleDeleteSubmit = async (e) => {
    e.preventDefault();

    if (confirmDeleteText.trim().toUpperCase() !== 'DELETE') {
      showAlert('Please type DELETE to confirm permanent account deletion.');
      return;
    }

    try {
      await axios.delete(buildApiUrl('/auth/me'), {
        ...getAuthConfig(),
        data: {
          password: deleteForm.password,
          reason: deleteForm.reason.trim()
        }
      });

      sessionStorage.removeItem('token');
      showAlert('Account deleted successfully.');
      navigate('/login');
    } catch (err) {
      const serverError = err.response?.data?.error || 'We could not delete your account.';
      showAlert(
        serverError === 'Password is incorrect.'
          ? 'The password you entered is incorrect. Please try again.'
          : serverError
      );
    }
  };

  return (
    <section className="profile-modern">
      <div className="profile-modern__hero">
        <div className="profile-modern__hero-copy">
          <p className="profile-modern__eyebrow">Profile Settings</p>
          <h2>Manage your account with the same smooth experience as the rest of Burger House.</h2>
          <p className="profile-modern__lead">
            Update your account details, keep your credentials secure, and control your data from one place.
          </p>
        </div>

        <div className="profile-modern__hero-stats">
          <div className="profile-modern__stat">
            <span className="profile-modern__stat-value">{profile.name || 'Guest'}</span>
            <span className="profile-modern__stat-label">Display Name</span>
          </div>
          <div className="profile-modern__stat">
            <span className="profile-modern__stat-value">{profile.role || 'user'}</span>
            <span className="profile-modern__stat-label">Account Role</span>
          </div>
          <div className="profile-modern__stat">
            <span className="profile-modern__stat-value">
              {profile.lastLogin ? formatDateTime(profile.lastLogin) : 'Unknown'}
            </span>
            <span className="profile-modern__stat-label">Last Login</span>
          </div>
        </div>
      </div>
      <div className="profile-modern__layout">
        <aside className="profile-modern__panel profile-modern__panel--overview">
          <p className="profile-modern__section-tag">Account Overview</p>
          <h3>Your current profile</h3>
          <div className="profile-modern__overview-list">
            <div className="profile-modern__overview-item">
              <span>Full Name</span>
              <strong>{profile.name || 'Not set'}</strong>
            </div>
            <div className="profile-modern__overview-item">
              <span>Email</span>
              <strong>{profile.email || 'Unknown'}</strong>
            </div>
            <div className="profile-modern__overview-item">
              <span>Role</span>
              <strong>{profile.role || 'user'}</strong>
            </div>
            <div className="profile-modern__overview-item">
              <span>Last Login</span>
              <strong>{profile.lastLogin ? formatDateTime(profile.lastLogin) : 'Unknown'}</strong>
            </div>
          </div>
        </aside>

        <div className="profile-modern__panel profile-modern__panel--form">
          <p className="profile-modern__section-tag">Update Credentials</p>
          <h3>Edit your profile</h3>
          <form className="profile-modern__form" onSubmit={handleUpdateSubmit}>
            <div className="profile-modern__field-grid">
              <div className="profile-modern__field">
                <label className="form-label">Full Name</label>
                <input
                  className="form-control"
                  type="text"
                  name="name"
                  value={updateForm.name}
                  onChange={handleUpdateChange}
                  required
                />
              </div>
              <div className="profile-modern__field">
                <label className="form-label">Email</label>
                <input
                  className="form-control"
                  type="email"
                  name="email"
                  value={updateForm.email}
                  onChange={handleUpdateChange}
                  required
                />
              </div>
            </div>

            <div className="profile-modern__field">
              <label className="form-label">Current Password</label>
              <input
                className="form-control"
                type="password"
                name="currentPassword"
                value={updateForm.currentPassword}
                onChange={handleUpdateChange}
                required
              />
            </div>

            <div className="profile-modern__field-grid">
              <div className="profile-modern__field">
                <label className="form-label">New Password</label>
                <input
                  className="form-control"
                  type="password"
                  name="newPassword"
                  value={updateForm.newPassword}
                  onChange={handleUpdateChange}
                />
              </div>
              <div className="profile-modern__field">
                <label className="form-label">Confirm New Password</label>
                <input
                  className="form-control"
                  type="password"
                  name="confirmNewPassword"
                  value={updateForm.confirmNewPassword}
                  onChange={handleUpdateChange}
                />
              </div>
            </div>

            <button className="btn btn-warning" type="submit">
              Save Changes
            </button>
          </form>
        </div>
      </div>

      <div className="profile-modern__panel profile-modern__panel--danger">
        <div className="profile-modern__danger-head">
          <div>
            <p className="profile-modern__section-tag">Danger Zone</p>
            <h3>Delete account</h3>
            <p className="profile-modern__danger-copy">
              This action is permanent and removes your related orders, reservations, and feedback.
            </p>
          </div>
          <button
            className="btn btn-danger"
            type="button"
            onClick={() => setShowDeleteConfirm((value) => !value)}
          >
            {showDeleteConfirm ? 'Cancel' : 'Delete Account'}
          </button>
        </div>

        {showDeleteConfirm && (
          <form className="profile-modern__delete-form" onSubmit={handleDeleteSubmit}>
            <div className="profile-delete-warning">
              <h4>Final Confirmation</h4>
              <p>
                This action cannot be undone. To continue, enter your password, tell us the reason,
                and type <strong>DELETE</strong> below.
              </p>
            </div>

            <div className="profile-modern__field-grid">
              <div className="profile-modern__field">
                <label className="form-label">Password Confirmation</label>
                <input
                  className="form-control"
                  type="password"
                  name="password"
                  value={deleteForm.password}
                  onChange={handleDeleteChange}
                  required
                />
              </div>
              <div className="profile-modern__field">
                <label className="form-label">Type DELETE to confirm</label>
                <input
                  className="form-control"
                  type="text"
                  value={confirmDeleteText}
                  onChange={(e) => setConfirmDeleteText(e.target.value)}
                  placeholder="DELETE"
                  required
                />
              </div>
            </div>

            <div className="profile-modern__field">
              <label className="form-label">Reason for Deleting Your Account</label>
              <textarea
                className="form-control"
                rows="4"
                name="reason"
                value={deleteForm.reason}
                onChange={handleDeleteChange}
                placeholder="Please tell us why you want to delete your account."
                required
              />
            </div>

            <button className="btn btn-danger" type="submit">
              Confirm Permanent Deletion
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

export default Profile;
