const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const timePattern = /^(0\d|1\d|2[0-3]):([0-5]\d)$/;

const normalizeText = (value) => (typeof value === 'string' ? value.trim() : '');

const isValidEmail = (value) => emailPattern.test(normalizeText(value));

const isStrongPassword = (value) =>
  typeof value === 'string' &&
  value.length >= 8 &&
  /[A-Z]/.test(value) &&
  /[a-z]/.test(value) &&
  /\d/.test(value);

const isBeforeToday = (dateValue) => {
  const selectedDate = new Date(dateValue);
  selectedDate.setHours(0, 0, 0, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return selectedDate < today;
};

const isToday = (dateValue) => {
  const selectedDate = new Date(dateValue);
  selectedDate.setHours(0, 0, 0, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return selectedDate.getTime() === today.getTime();
};

const isPastTimeForToday = (dateValue, timeValue) => {
  if (!isToday(dateValue) || !timePattern.test(normalizeText(timeValue))) {
    return false;
  }

  const [hours, minutes] = normalizeText(timeValue).split(':').map(Number);
  const selectedTimeInMinutes = (hours * 60) + minutes;

  const now = new Date();
  const currentTimeInMinutes = (now.getHours() * 60) + now.getMinutes();

  return selectedTimeInMinutes < currentTimeInMinutes;
};

const validateSignupInput = ({ name, email, password }) => {
  if (!normalizeText(name) || normalizeText(name).length < 2) {
    return 'Full name must be at least 2 characters long.';
  }

  if (!isValidEmail(email)) {
    return 'Please enter a valid email address.';
  }

  if (!isStrongPassword(password)) {
    return 'Password must be at least 8 characters and include uppercase, lowercase, and a number.';
  }

  return null;
};

const validateProfileUpdateInput = ({ name, email, newPassword }) => {
  if (!normalizeText(name) || normalizeText(name).length < 2) {
    return 'Full name must be at least 2 characters long.';
  }

  if (!isValidEmail(email)) {
    return 'Please enter a valid email address.';
  }

  if (newPassword && !isStrongPassword(newPassword)) {
    return 'New password must be at least 8 characters and include uppercase, lowercase, and a number.';
  }

  return null;
};

const validateReservationInput = ({ name, email, date, time, guests }) => {
  const normalizedGuests = Number(guests);

  if (!normalizeText(name) || normalizeText(name).length < 2) {
    return 'Reservation name must be at least 2 characters long.';
  }

  if (!isValidEmail(email)) {
    return 'Please enter a valid reservation email.';
  }

  if (!date || Number.isNaN(new Date(date).getTime())) {
    return 'Please choose a valid reservation date.';
  }

  const reservationDate = new Date(date);
  if (isBeforeToday(reservationDate)) {
    return 'Reservation date cannot be before today.';
  }

  if (!timePattern.test(normalizeText(time))) {
    return 'Please choose a valid reservation time.';
  }

  if (isPastTimeForToday(reservationDate, time)) {
    return 'Reservation time cannot be before the current time for today.';
  }

  if (!Number.isInteger(normalizedGuests) || normalizedGuests < 1 || normalizedGuests > 20) {
    return 'Guests must be a whole number between 1 and 20.';
  }

  return null;
};

const validateFeedbackInput = ({ name, email, message, rating }) => {
  const normalizedRating = Number(rating);

  if (!normalizeText(name) || normalizeText(name).length < 2) {
    return 'Feedback name must be at least 2 characters long.';
  }

  if (!isValidEmail(email)) {
    return 'Please enter a valid feedback email.';
  }

  if (!Number.isInteger(normalizedRating) || normalizedRating < 1 || normalizedRating > 5) {
    return 'Rating must be a whole number between 1 and 5.';
  }

  return null;
};

const validateOrderItems = (items) => {
  if (!Array.isArray(items) || items.length === 0) {
    return 'Order must include at least one item.';
  }

  for (const item of items) {
    if (!normalizeText(item.name)) {
      return 'Each order item must have a name.';
    }

    if (!Number.isFinite(Number(item.price)) || Number(item.price) <= 0) {
      return 'Each order item must have a valid price.';
    }

    if (!Number.isInteger(Number(item.quantity)) || Number(item.quantity) < 1) {
      return 'Each order item quantity must be at least 1.';
    }
  }

  return null;
};

const calculateOrderTotal = (items) =>
  items.reduce((sum, item) => sum + (Number(item.price) * Number(item.quantity)), 0);

const validateOrderInput = ({ items, total, notes = '' }) => {
  const itemError = validateOrderItems(items);
  if (itemError) {
    return itemError;
  }

  if (typeof notes === 'string' && notes.trim().length > 300) {
    return 'Order notes must be 300 characters or fewer.';
  }

  const calculatedTotal = calculateOrderTotal(items);
  const normalizedTotal = Number(total);

  if (!Number.isFinite(normalizedTotal) || Math.abs(calculatedTotal - normalizedTotal) > 0.01) {
    return 'Order total does not match the selected items.';
  }

  return null;
};

module.exports = {
  normalizeText,
  isValidEmail,
  validateSignupInput,
  validateProfileUpdateInput,
  validateReservationInput,
  validateFeedbackInput,
  validateOrderInput,
  calculateOrderTotal
};
