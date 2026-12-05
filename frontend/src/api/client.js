const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/+$/, '');
const TOKEN_STORAGE_KEY = 'erp_topic51_token';
const USER_STORAGE_KEY = 'erp_topic51_user';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function getStoredUser() {
  const raw = localStorage.getItem(USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveSession(accessToken, user) {
  localStorage.setItem(TOKEN_STORAGE_KEY, accessToken);
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

export class ApiClientError extends Error {
  constructor({ status, error, message, path, fieldErrors, timestamp }) {
    super(message || 'Request failed');
    this.name = 'ApiClientError';
    this.status = status;
    this.error = error;
    this.path = path;
    this.fieldErrors = fieldErrors || null;
    this.timestamp = timestamp;
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiClientError({
      status: 0,
      error: 'Network Error',
      message: `Unable to connect to backend server at ${API_BASE}. Ensure Spring Boot is running.`,
      path,
    });
  }

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const payload = isJson ? await response.json().catch(() => null) : null;

  if (!response.ok) {
    if (payload && typeof payload === 'object') {
      throw new ApiClientError({
        status: payload.status || response.status,
        error: payload.error || response.statusText,
        message: payload.message || `HTTP ${response.status} error`,
        path: payload.path || path,
        fieldErrors: payload.fieldErrors || null,
        timestamp: payload.timestamp,
      });
    }
    throw new ApiClientError({
      status: response.status,
      error: response.statusText,
      message: `Request failed with status ${response.status}`,
      path,
    });
  }

  return payload;
}

export const api = {
  getAuthConfig: () => request('/api/auth/config'),
  loginWithGoogle: (idToken) =>
    request('/api/auth/google', {
      method: 'POST',
      body: JSON.stringify({ idToken }),
    }),
  getCurrentUser: () => request('/api/auth/me'),
  logout: () => request('/api/auth/logout', { method: 'POST' }),

  getDomains: () => request('/api/domains'),
  getDomainById: (domainId) => request(`/api/domains/${domainId}`),
  getStudentsByDomain: (domainId) => request(`/api/domains/${domainId}/students`),
  createDomain: (data) =>
    request('/api/domains', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateDomain: (domainId, data) =>
    request(`/api/domains/${domainId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteDomain: (domainId) =>
    request(`/api/domains/${domainId}`, {
      method: 'DELETE',
    }),
};
