const API = import.meta.env.VITE_API_URL;

// fetch() that adds the login token and turns server errors into messages.
export async function apiFetch(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
  });

  const body = await res.json().catch(() => ({}));
  if (res.status === 401) throw new Error('Please log in again.');
  if (!res.ok) {
    const message = Array.isArray(body.message) ? body.message.join(', ') : body.message;
    throw new Error(message ?? `Request failed (${res.status})`);
  }
  return body;
}

// Reads the login token (only used to show or hide things on screen).
export function getUser() {
  try {
    const part = localStorage.getItem('token').split('.')[1];
    return JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/')));
  } catch {
    return null;
  }
}

export function getRole() {
  return getUser()?.role ?? null;
}
