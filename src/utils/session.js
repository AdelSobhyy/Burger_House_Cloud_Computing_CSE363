import { jwtDecode } from 'jwt-decode';

export const getSessionToken = () => sessionStorage.getItem('token');

export const getSessionUser = () => {
  const token = getSessionToken();

  if (!token) {
    return null;
  }

  try {
    return jwtDecode(token);
  } catch (err) {
    return null;
  }
};

export const isAdminUser = () => getSessionUser()?.role === 'admin';
