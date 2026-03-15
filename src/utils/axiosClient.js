/**
 * Centralised fetch wrapper.
 * All requests go through the API gateway defined in vite.config.js → /api proxy.
 *
 * Usage:
 *   import { http } from '../../../utils/axiosClient';
 *   const data = await http('/shifts?date=2026-01-01');
 *   const result = await http('/shifts', { method: 'POST', body: JSON.stringify(payload) });
 */

const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
};

export async function http(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    headers: { ...DEFAULT_HEADERS, ...options.headers },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
  return data.result ?? data;
}
