export const getToken = () => sessionStorage.getItem('token');

export const getAuthConfig = () => {
  const token = getToken();

  return token
    ? { headers: { Authorization: `Bearer ${token}` } }
    : {};
};
