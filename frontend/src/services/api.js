const API_BASE = '/api';

export function getStoredSession() {
  try {
    const raw = localStorage.getItem('ongc_tims_session');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSession(session) {
  localStorage.setItem('ongc_tims_session', JSON.stringify(session));
}

export function clearSession() {
  localStorage.removeItem('ongc_tims_session');
}

async function request(path, options = {}) {
  const session = getStoredSession();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (session?.access_token) {
    headers['Authorization'] = `Bearer ${session.access_token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) {
      clearSession();
    }
    throw new Error(data.detail || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  login: (email, password) =>
    request('/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  getTrainings: () => request('/trainings'),
  getParticipantAnalytics: () => request('/analytics/participant'),
  getNominations: () => request('/nominations'),
  addTraining: (track) =>
    request('/trainings', {
      method: 'POST',
      body: JSON.stringify(track),
    }),
  bulkImportTrainings: (tracks) =>
    request('/trainings/bulk', {
      method: 'POST',
      body: JSON.stringify({ tracks }),
    }),
};
