export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  socketUrl: import.meta.env.VITE_SOCKET_URL || `${window.location.protocol}//${window.location.hostname}:9092`,
} as const
