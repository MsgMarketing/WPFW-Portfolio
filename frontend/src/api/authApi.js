import { apiFetch } from './client';

export function registerUser(email, password) {
  return apiFetch('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function loginUser(email, password) {
  return apiFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function getCurrentUser() {
  return apiFetch('/api/auth/me');
}

export function logoutUser() {
  return apiFetch('/api/auth/logout', {
    method: 'POST',
  });
}
