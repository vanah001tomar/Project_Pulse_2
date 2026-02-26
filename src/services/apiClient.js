import useAuthStore from '../store/useAuthStore'
const BASE_URL = (process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000').replace(/\/$/, '')

class ApiError extends Error {
  constructor(message, status, payload) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.payload = payload
  }
}

const buildUrl = (path) => `${BASE_URL}${path}`

const request = async (path, options = {}) => {
  const { method = 'GET', body, headers, credentials = 'include' } = options
  const accessToken = useAuthStore.getState().accessToken
  const response = await fetch(buildUrl(path), {
    method,
    credentials,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...(headers || {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  if (response.status === 204) return null

  const contentType = response.headers.get('content-type') || ''
  const isJson = contentType.includes('application/json')
  const payload = isJson ? await response.json() : await response.text()

  if (!response.ok) {
    const message =
      payload?.error?.message ||
      payload?.message ||
      payload?.error ||
      response.statusText ||
      'Request failed'
    throw new ApiError(message, response.status, payload)
  }

  return payload?.data ?? payload
}

export { ApiError, request }
