const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');

async function apiRequest(endpoint, { method = 'GET', body, token } = {}) {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      'Unable to connect to the server. Please check that the backend is running and try again.'
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      data?.message ||
      data?.error ||
      (response.status >= 500
        ? 'Server error occurred. Please try again later.'
        : 'Request failed. Please check your input.');
    throw new Error(message);
  }

  return data;
}

export function loginUser({ email, password }) {
  return apiRequest('/api/v1/auth/login', {
    method: 'POST',
    body: { email, password },
  });
}

export function registerUser({ name, email, phone, password }) {
  return apiRequest('/api/v1/auth/register', {
    method: 'POST',
    body: { name, email, phone, password },
  });
}

export { API_BASE_URL, apiRequest };
