// Backend base URL, set per environment via VITE_API_BASE_URL (see client/.env.example).
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000').replace(/\/$/, '');
