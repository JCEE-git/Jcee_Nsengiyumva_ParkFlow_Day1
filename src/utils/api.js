const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
const ORIGIN = BASE.replace(/\/api$/, '');
const TOKEN_KEY = 'pf_token';

export const getToken = () => {
  try { return sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY) || null; } catch { return null; }
};
export const clearToken = () => {
  try { localStorage.removeItem(TOKEN_KEY); sessionStorage.removeItem(TOKEN_KEY); } catch { /* storage unavailable */ }
};
export const setToken = (token, remember) => {
  clearToken();
  if (!token) return;
  try { (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token); } catch { /* storage unavailable */ }
};

export const assetUrl = (p) => (p ? `${ORIGIN}${p}` : null);

export async function api(path, { method = 'GET', body, form } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  let payload;
  if (form) payload = form;
  else if (body !== undefined) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body); }
  let res;
  try {
    res = await fetch(`${BASE}${path}`, { method, headers, body: payload });
  } catch {
    throw new Error('Cannot reach the ParkFlow API. Check that the backend is running.');
  }
  let json = null;
  try { json = await res.json(); } catch { /* not JSON */ }
  if (!res.ok || !json?.success) {
    const e = json?.error;
    const details = e?.details?.map((d) => d.message).filter(Boolean).join(' ');
    throw new Error(details || e?.message || `Request failed (${res.status}).`);
  }
  return json.data;
}
