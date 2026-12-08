// In-memory Bearer token store (avoids localStorage/sessionStorage token exposure)
let memoryAuthToken = null;

export function setApiAuthToken(token) {
  memoryAuthToken = token || null;
}

export function getApiAuthToken() {
  return memoryAuthToken;
}

async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (memoryAuthToken) {
    headers.Authorization = `Bearer ${memoryAuthToken}`;
  }

  const res = await fetch(`/api${path}`, {
    ...options,
    headers
  });

  const data = await res.json().catch(() => ({
    success: false,
    message: 'Unexpected response from server.'
  }));

  if (!res.ok) {
    const err = new Error(data.message || `Request failed (${res.status})`);
    err.data = data;
    err.status = res.status;
    throw err;
  }

  return data;
}

export const api = {
  // Health & Stats
  getHealth: () => request('/health'),
  getStats: () => request('/stats'),

  // Auth
  login: (email, password, loginScope) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, loginScope })
    }),
  register: (payload) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  claimControllerPassword: (email, password) =>
    request('/auth/claim-password', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }),
  applyAsController: (payload) =>
    request('/auth/apply-controller', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  getControllerApplications: () => request('/auth/controller-applications'),
  reviewControllerApplication: (id, decision) =>
    request(`/auth/controller-applications/${id}/review`, {
      method: 'POST',
      body: JSON.stringify({ decision })
    }),
  getMe: () => request('/auth/me'),

  // Clubs
  getClubs: () => request('/clubs'),

  // Events (Primary Module)
  getEvents: (params = {}) => {
    const query = new URLSearchParams();
    if (params.clubId && params.clubId !== 'all') query.set('clubId', params.clubId);
    if (params.wingSlug && params.wingSlug !== 'all') query.set('wingSlug', params.wingSlug);
    if (params.status && params.status !== 'all') query.set('status', params.status);
    if (params.search) query.set('search', params.search);
    const qs = query.toString();
    return request(`/events${qs ? `?${qs}` : ''}`);
  },
  getEventById: (id) => request(`/events/${id}`),
  createEvent: (payload) =>
    request('/events', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  updateEvent: (id, payload) =>
    request(`/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),
  deleteEvent: (id) =>
    request(`/events/${id}`, {
      method: 'DELETE'
    }),
  registerForEvent: (eventId, payload) =>
    request(`/events/${eventId}/register`, {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  approveRegistration: (eventId, regId, body = {}) =>
    request(regId ? `/events/${eventId}/registrations/${regId}/approve` : `/events/${eventId}/approve`, {
      method: 'POST',
      body: JSON.stringify(body)
    }),
  rejectRegistration: (eventId, regId) =>
    request(`/events/${eventId}/registrations/${regId}/reject`, {
      method: 'POST'
    }),
  deleteRegistration: (eventId, regId) =>
    request(`/events/${eventId}/registrations/${regId}`, {
      method: 'DELETE'
    }),

  // Club Membership Applications
  getClubApplications: (params = {}) => {
    const query = new URLSearchParams();
    if (params.targetClub && params.targetClub !== 'all') query.set('targetClub', params.targetClub);
    if (params.targetWing && params.targetWing !== 'all') query.set('targetWing', params.targetWing);
    if (params.status && params.status !== 'all') query.set('status', params.status);
    const qs = query.toString();
    return request(`/clubs/applications${qs ? `?${qs}` : ''}`);
  },
  submitClubApplication: (payload) =>
    request('/clubs/applications', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  approveClubApplication: (id, adminNotes) =>
    request(`/clubs/applications/${id}/approve`, {
      method: 'PATCH',
      body: JSON.stringify({ adminNotes })
    }),
  rejectClubApplication: (id, adminNotes) =>
    request(`/clubs/applications/${id}/reject`, {
      method: 'PATCH',
      body: JSON.stringify({ adminNotes })
    }),
  deleteClubApplication: (id) =>
    request(`/clubs/applications/${id}`, {
      method: 'DELETE'
    }),

  // Announcements & Gallery
  getAnnouncements: () => request('/announcements'),
  createAnnouncement: (payload) =>
    request('/announcements', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  updateAnnouncement: (id, payload) =>
    request(`/announcements/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),
  deleteAnnouncement: (id) =>
    request(`/announcements/${id}`, {
      method: 'DELETE'
    }),
  getGallery: () => request('/gallery'),
  likePhoto: (id) => request(`/gallery/${id}/like`, { method: 'POST' }),
  createGalleryItem: (payload) =>
    request('/gallery', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  deleteGalleryItem: (id) =>
    request(`/gallery/${id}`, {
      method: 'DELETE'
    })
};
