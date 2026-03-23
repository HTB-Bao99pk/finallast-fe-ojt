// Central API gateway constant used across the frontend
// Allow override via Vite env var `VITE_API_GATEWAY` (set in .env)
export const API_GATE_WAY =  'https://api-gate-way.onrender.com';
export const API_GATEWAY = API_GATE_WAY;

// Auth Service URL - Real backend for authentication
// Allow override via Vite env var `VITE_AUTH_SERVICE_URL` (set in .env)
export const AUTH_SERVICE_URL = import.meta.env.VITE_AUTH_SERVICE_URL || 'https://auth-service-wq2a.onrender.com';

// Service endpoint prefixes
export const API_ENDPOINT = {
  REPORT: import.meta.env.DEV
    ? '/api/reports-service'
    : `${API_GATEWAY}/api/reports-service`,
  ENGAGEMENT: import.meta.env.DEV
    ? '/api/engagement-service'
    : `${API_GATEWAY}/api/engagement-service`,
};

export default {
  API_GATE_WAY,
  API_GATEWAY,
  AUTH_SERVICE_URL,
};
