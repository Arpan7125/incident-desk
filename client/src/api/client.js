/** An error answer from the API, with any messages for single fields. */
export class ApiError extends Error {
  constructor(message, status, details = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = Object.fromEntries(details.map(({ field, message: text }) => [field, text]));
  }
}

async function request(path, { method = 'GET', body, signal } = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      signal,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('Could not reach the server. Check your connection and try again.', 0);
  }

  if (response.status === 204) return null;

  // A proxy can answer with an HTML error page, so do not assume JSON.
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    throw new ApiError(
      data?.error?.message ?? 'The server is not responding correctly. Try again shortly.',
      response.status,
      data?.error?.details,
    );
  }
  return data;
}

export const api = {
  getStats: (signal) => request('/stats', { signal }),
  listIncidents: (query, signal) => request(`/incidents?${new URLSearchParams(query)}`, { signal }),
  getIncident: (id, signal) => request(`/incidents/${id}`, { signal }),
  createIncident: (body) => request('/incidents', { method: 'POST', body }),
  updateIncident: (id, body) => request(`/incidents/${id}`, { method: 'PATCH', body }),
  deleteIncident: (id) => request(`/incidents/${id}`, { method: 'DELETE' }),
  changeStatus: (id, body) => request(`/incidents/${id}/status`, { method: 'PATCH', body }),
  addNote: (id, body) => request(`/incidents/${id}/notes`, { method: 'POST', body }),
};
