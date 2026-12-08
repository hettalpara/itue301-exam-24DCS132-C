const rawBaseUrl =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.VITE_API_URL
    ? `${import.meta.env.VITE_API_URL.replace(/\/+$/, '')}/api/v1`
    : 'http://localhost:5000/api/v1');

const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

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
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  return data;
}

export function loginUser({ email, password }) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
}

export function registerUser({ name, email, phone, password }) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: { name, email, phone, password },
  });
}

export function fetchHubs() {
  return apiRequest('/hubs');
}

export function updateHubStatus(hubId, isOperational, token) {
  return apiRequest(`/hubs/${hubId}`, {
    method: 'PATCH',
    body: { isOperational },
    token,
  });
}

export function createParcel({ originHubId, destinationCity, weightKg, serviceType }, token) {
  return apiRequest('/parcels', {
    method: 'POST',
    body: { originHubId, destinationCity, weightKg, serviceType },
    token,
  });
}

export function fetchAllParcels(token) {
  return apiRequest('/parcels', {
    token,
  });
}

export function fetchMyParcels(token) {
  return apiRequest('/parcels/my', {
    token,
  });
}

export function cancelParcel(parcelId, token) {
  return apiRequest(`/parcels/${parcelId}/cancel`, {
    method: 'PATCH',
    token,
  });
}

export function updateParcelStatus(parcelId, status, token) {
  return apiRequest(`/parcels/${parcelId}/status`, {
    method: 'PATCH',
    body: { status },
    token,
  });
}

export { API_BASE_URL, apiRequest };
