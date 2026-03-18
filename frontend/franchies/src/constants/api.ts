// Central API gateway constant used across the frontend
// Allow override via Vite env var `VITE_API_GATEWAY` (set in .env)
export const API_GATE_WAY = import.meta.env.VITE_API_GATEWAY || 'https://api-gate-way.onrender.com';
export const API_GATEWAY = API_GATE_WAY;

export default {
  API_GATE_WAY,
  API_GATEWAY,
};
