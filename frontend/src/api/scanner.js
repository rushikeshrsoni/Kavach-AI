const API_BASE_URL = (import.meta.env.VITE_API_URL || 'https://kavach-ai-i4yy.onrender.com').replace(/\/+$/, '');

async function requestJson(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    const err = new Error(
      'Unable to reach Kavach AI backend at https://kavach-ai-i4yy.onrender.com. Start the FastAPI server and try again.'
    );
    err.isNetworkError = true;
    throw err;
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const detail = data?.detail || `Server returned HTTP ${response.status}.`;
    throw new Error(typeof detail === 'string' ? detail : 'Request failed.');
  }

  return data;
}

export async function checkBackendHealth() {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 3000);
  try {
    const res = await fetch(`${API_BASE_URL}/api/health`, {
      method: 'GET',
      signal: controller.signal,
    });
    if (!res.ok) return false;
    const data = await res.json();
    return data?.status === 'ok';
  } catch {
    return false;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export function scanUrl(url, language = 'EN') {
  return requestJson('/api/scan/url', {
    method: 'POST',
    body: JSON.stringify({ url, language }),
  });
}

export function scanMessage(message, language = 'EN') {
  return requestJson('/api/scan/message', {
    method: 'POST',
    body: JSON.stringify({ message, language }),
  });
}

export function scanUpi(payload, language = 'EN') {
  return requestJson('/api/scan/upi', {
    method: 'POST',
    body: JSON.stringify({ payload, language }),
  });
}

export function fetchStats() {
  return requestJson('/api/stats', { method: 'GET' });
}

export function fetchHistory(limit = 20) {
  return requestJson(`/api/history?limit=${encodeURIComponent(limit)}`, {
    method: 'GET',
  });
}

export function fetchRecentReports(limit = 15) {
  return requestJson(`/api/reports/recent?limit=${encodeURIComponent(limit)}`, {
    method: 'GET',
  });
}

export function submitThreatReport(payload) {
  return requestJson('/api/report', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function syncThreatFeed() {
  return requestJson('/api/feeds/sync', { method: 'POST' });
}
