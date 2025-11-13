// WebSocket constants
export const WS_BASE_URL = import.meta.env.VITE_WS_URL ?? import.meta.env.VITE_API_URL?.replace('/api', '') ?? 'http://localhost:8080';
export const WS_ENDPOINT = '/ws';
export const WS_URL = `${WS_BASE_URL}${WS_ENDPOINT}`;

// Dashboard topics
export const DASHBOARD_SUMMARY_TOPIC = '/topic/dashboard/summary';

