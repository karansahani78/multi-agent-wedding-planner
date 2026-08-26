import { NextResponse } from 'next/server'

/**
 * Server-side proxy to the real Spring Boot backend.
 *
 * Forwards POST /api/plan  ->  {BACKEND}/api/weddings/plan
 *
 * The backend base URL is configurable via the WEDDING_API_BASE_URL
 * environment variable and defaults to http://localhost:8080 (the URL
 * the backend documents in application.properties: server.port=8080).
 *
 * The backend's HTTP status and body are passed through unchanged so the
 * UI can display real errors (including 429 rate limits). No fabrication.
 */
const BACKEND_BASE_URL =
  process.env.WEDDING_API_BASE_URL ?? 'http://localhost:8080'

// The agent pipeline (Requirement -> Research w/ web search -> Planner) is a
// single synchronous call that can take several minutes. Allow the route and
// the outbound fetch plenty of headroom so we don't abort a healthy request.
const BACKEND_TIMEOUT_MS = 290_000

// Extend the serverless function limit (used when deployed) to match.
export const maxDuration = 300

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { message: 'Invalid JSON body.' },
      { status: 400 },
    )
  }

  const target = `${BACKEND_BASE_URL.replace(/\/$/, '')}/api/weddings/plan`

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), BACKEND_TIMEOUT_MS)
  const startedAt = Date.now()

  let backendResponse: Response
  try {
    console.log('[v0] proxy -> POST', target)
    backendResponse = await fetch(target, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Bypass the ngrok free-tier browser interstitial so we get JSON,
        // not the HTML warning page.
        'ngrok-skip-browser-warning': 'true',
      },
      body: JSON.stringify(body),
      cache: 'no-store',
      signal: controller.signal,
    })
    console.log(
      '[v0] proxy <- status',
      backendResponse.status,
      'in',
      `${Math.round((Date.now() - startedAt) / 1000)}s`,
    )
  } catch (err) {
    const elapsed = Math.round((Date.now() - startedAt) / 1000)
    const aborted = err instanceof Error && err.name === 'AbortError'
    console.log('[v0] proxy error after', `${elapsed}s`, '-', String(err))
    return NextResponse.json(
      {
        message: aborted
          ? `The backend did not respond within ${Math.round(
              BACKEND_TIMEOUT_MS / 1000,
            )}s. The agent pipeline may still be running on the server — try again, or check the backend logs.`
          : `Could not connect to the backend at ${BACKEND_BASE_URL}. ${
              err instanceof Error ? err.message : ''
            }`.trim(),
      },
      { status: aborted ? 504 : 502 },
    )
  } finally {
    clearTimeout(timeout)
  }

  const text = await backendResponse.text()
  const contentType =
    backendResponse.headers.get('content-type') ?? 'application/json'

  return new NextResponse(text, {
    status: backendResponse.status,
    headers: { 'content-type': contentType },
  })
}
