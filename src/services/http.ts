import axios, { AxiosError } from 'axios'
import { env } from '../config/env'
import type { ApiError } from '../types/api'

export const http = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 10_000,
})

export const normalizeApiError = (error: unknown): ApiError => {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{ error?: ApiError }>
    const payload = axiosError.response?.data?.error
    if (payload) {
      return {
        code: payload.code || 'api_error',
        message: payload.message || 'Something went wrong.',
        details: payload.details,
      }
    }

    return {
      code: axiosError.code || 'network_error',
      message: axiosError.message || 'Unable to reach the server.',
      details: {},
    }
  }

  if (error instanceof Error) {
    return {
      code: 'unknown_error',
      message: error.message,
      details: {},
    }
  }

  return {
    code: 'unknown_error',
    message: 'An unexpected error occurred.',
    details: {},
  }
}

http.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(normalizeApiError(error)),
)
