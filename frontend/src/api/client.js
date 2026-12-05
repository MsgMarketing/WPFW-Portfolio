export class ApiError extends Error {
  constructor(status, message, errors = []) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

export async function apiFetch(url, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const method = (options.method || 'GET').toUpperCase();
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const csrfResponse = await fetch('/api/security/csrf', {
      credentials: 'include',
      cache: 'no-store',
      signal: options.signal,
    });
    if (!csrfResponse.ok) {
      throw new ApiError(csrfResponse.status, 'Beveiligingstoken (CSRF) ophalen mislukt.');
    }
    const csrfData = await csrfResponse.json();
    headers['X-CSRF-TOKEN'] = csrfData.token;
  }

  const response = await fetch(url, {
    ...options,
    credentials: 'include',
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    let message = data?.message || data?.title || `Fout (${response.status})`;
    let validationErrors = [];

    if (response.status === 401) {
      message = 'Niet ingelogd (401): log eerst in om deze actie uit te voeren.';
    } else if (response.status === 403) {
      message = 'Geen toegang (403): alleen gebruikers met de rol Editor of Admin mogen dit doen.';
    } else if (response.status === 400) {
      if (data?.errors) {
        validationErrors = Array.isArray(data.errors)
          ? data.errors
          : Object.values(data.errors).flat();
        message = 'Ongeldige invoer (400): controleer de velden.';
      } else {
        message = data?.message || 'Ongeldig verzoek of ontbrekend CSRF-token (400).';
      }
    }

    throw new ApiError(response.status, message, validationErrors);
  }

  return data;
}
