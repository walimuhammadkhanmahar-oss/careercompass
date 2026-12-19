const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');

export class ApiClientError extends Error {
  constructor(message, { status = 0, code = 'ERROR', fieldErrors = null } = {}) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

async function request(path, { method = 'GET', body, params, signal } = {}) {
  let url = `${API_BASE}${path}`;
  if (params) {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== '') {
        search.set(key, String(value));
      }
    }
    const qs = search.toString();
    if (qs) url += `?${qs}`;
  }

  const headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  let response;
  try {
    response = await fetch(url, {
      method,
      headers,
      credentials: 'include',
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiClientError('We could not reach the server right now. Please check your connection and try again.', {
      status: 0,
      code: 'NETWORK_ERROR',
    });
  }

  let json = null;
  try {
    json = await response.json();
  } catch {
    json = null;
  }

  if (!response.ok) {
    const fallbackMessage =
      response.status === 502 || response.status === 503 || response.status === 504
        ? 'Cannot reach the backend API server. Make sure the backend is running on port 5000.'
        : 'An unexpected error occurred. Please try again.';
    throw new ApiClientError(json?.error?.message || fallbackMessage, {
      status: response.status,
      code: json?.error?.code || 'HTTP_ERROR',
      fieldErrors: json?.error?.fieldErrors || null,
    });
  }

  return json;
}

export const api = {
  // Public endpoints
  getHealth: () => request('/health'),
  getCategories: (signal) => request('/categories', { signal }),
  getCities: (signal) => request('/cities', { signal }),
  getOpportunities: (params, signal) => request('/opportunities', { params, signal }),
  getOpportunityDetail: (idOrSlug, signal) => request(`/opportunities/${encodeURIComponent(idOrSlug)}`, { signal }),
  applyToOpportunity: (idOrSlug, payload) =>
    request(`/opportunities/${encodeURIComponent(idOrSlug)}/apply`, { method: 'POST', body: payload }),

  // Auth endpoints
  getSession: () => request('/auth/session'),
  signIn: (credentials) => request('/auth/signin', { method: 'POST', body: credentials }),
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  login: (credentials) => request('/auth/login', { method: 'POST', body: credentials }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  getMe: () => request('/auth/me'),

  // User endpoints (Bookmarks & Pending-Review Submissions)
  getSavedOpportunities: (signal) => request('/user/saved', { signal }),
  toggleSavedOpportunity: (opportunityId) =>
    request(`/user/saved/${encodeURIComponent(opportunityId)}`, { method: 'POST' }),
  getMyApplications: (signal) => request('/user/applications', { signal }),
  getMySubmissions: (signal) => request('/user/submissions', { signal }),
  getMySubmission: (id, signal) => request(`/user/submissions/${encodeURIComponent(id)}`, { signal }),
  createSubmission: (payload) => request('/user/submissions', { method: 'POST', body: payload }),
  updateSubmission: (id, payload) =>
    request(`/user/submissions/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload }),

  // Protected Admin endpoints
  getAdminStats: (signal) => request('/admin/stats', { signal }),
  getAdminOpportunities: (params, signal) => request('/admin/opportunities', { params, signal }),
  getAdminOpportunity: (id, signal) => request(`/admin/opportunities/${encodeURIComponent(id)}`, { signal }),
  createOpportunity: (payload) => request('/admin/opportunities', { method: 'POST', body: payload }),
  updateOpportunity: (id, payload) =>
    request(`/admin/opportunities/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload }),
  updateOpportunityStatus: (id, status) =>
    request(`/admin/opportunities/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: { status } }),
  deleteOpportunity: (id, permanent = false) =>
    request(`/admin/opportunities/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      params: permanent ? { permanent: 'true' } : undefined,
    }),
  checkDuplicates: (payload) => request('/admin/opportunities/check-duplicate', { method: 'POST', body: payload }),
  getAuditLogs: (params, signal) => request('/admin/audit-logs', { params, signal }),
  getAdminApplications: (params, signal) => request('/admin/applications', { params, signal }),
  updateAdminApplication: (id, payload) =>
    request(`/admin/applications/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload }),
};
