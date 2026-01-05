const DEFAULT_API_BASE_URL = 'http://localhost:3000/api/v1'

const { VITE_API_BASE_URL } = import.meta.env

export const env = {
  apiBaseUrl: (VITE_API_BASE_URL as string | undefined) ?? DEFAULT_API_BASE_URL,
} as const
