const DEFAULT_API_BASE_URL = 'http://localhost:5000';

export const API_BASE_URL =
  (process.env.REACT_APP_API_URL || DEFAULT_API_BASE_URL).replace(/\/+$/, '');

export const buildApiUrl = (path) => `${API_BASE_URL}${path}`;
