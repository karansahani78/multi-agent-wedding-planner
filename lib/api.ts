import type { ApiError, WeddingPlan } from './types'

/**
 * API communication layer.
 *
 * The browser calls the Next.js proxy route (`/api/plan`) which forwards
 * to the real Spring Boot backend. This avoids CORS while keeping the
 * backend URL configurable server-side (WEDDING_API_BASE_URL).
 *
 * The proxy faithfully passes through the backend's HTTP status and body,
 * including 429 rate-limit responses. No mock data is ever produced here.
 */
export async function planWedding(
  message: string,
  options?: { signal?: AbortSignal },
): Promise<WeddingPlan> {
  let response: Response
  try {
    response = await fetch('/api/plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
      signal: options?.signal,
    })
  } catch (err) {
    // Network / connection failure (e.g. backend not running).
    const error: ApiError = {
      status: 0,
      message:
        err instanceof Error && err.name === 'AbortError'
          ? 'Request cancelled.'
          : 'Could not reach the backend. Is the Spring Boot server running and reachable from this app?',
    }
    throw error
  }

  if (!response.ok) {
    let message = `Request failed with status ${response.status}.`
    try {
      const text = await response.text()
      if (text) {
        try {
          const parsed = JSON.parse(text)
          message =
            parsed.message || parsed.error || parsed.detail || text
        } catch {
          message = text
        }
      }
    } catch {
      /* keep default message */
    }
    const error: ApiError = { status: response.status, message }
    throw error
  }

  return (await response.json()) as WeddingPlan
}
