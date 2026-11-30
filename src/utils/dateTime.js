const DATE_OPTIONS = {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
};

const DATE_TIME_OPTIONS = {
  ...DATE_OPTIONS,
  hour: 'numeric',
  minute: '2-digit',
  hour12: true
};

export const formatDate = (value) => {
  if (!value) {
    return '';
  }

  return new Date(value).toLocaleDateString('en-US', DATE_OPTIONS);
};

export const formatDateTime = (value) => {
  if (!value) {
    return '';
  }

  return new Date(value).toLocaleString('en-US', DATE_TIME_OPTIONS);
};

export const formatTime12Hour = (value) => {
  if (!value) {
    return '';
  }

  const [hourString, minuteString] = value.split(':');
  const hour = Number(hourString);
  const minute = Number(minuteString || '0');

  if (Number.isNaN(hour) || Number.isNaN(minute)) {
    return value;
  }

  const suffix = hour >= 12 ? 'PM' : 'AM';
  const normalizedHour = hour % 12 || 12;
  const normalizedMinute = String(minute).padStart(2, '0');

  return `${normalizedHour}:${normalizedMinute} ${suffix}`;
};
