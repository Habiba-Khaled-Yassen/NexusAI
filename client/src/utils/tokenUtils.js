// Helpers for storing/reading auth data from localStorage

export const getToken = () => localStorage.getItem('giu_token');

export const setToken = (token) => localStorage.setItem('giu_token', token);

export const removeToken = () => localStorage.removeItem('giu_token');

export const getUser = () => {
  const user = localStorage.getItem('giu_user');
  try {
    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
};

export const setUser = (user) =>
  localStorage.setItem('giu_user', JSON.stringify(user));

export const removeUser = () => localStorage.removeItem('giu_user');

export const clearAuth = () => {
  removeToken();
  removeUser();
};