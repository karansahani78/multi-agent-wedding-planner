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

  let backendResponse: Response
  try {
    backendResponse = await fetch(target, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      cache: 'no-store',
    })
  } catch (err) {
    return NextResponse.json(
      {
        message: `Could not connect to the backend at ${BACKEND_BASE_URL}. ${
          err instanceof Error ? err.message : ''
        }`.trim(),
      },
      { status: 502 },
    )
  }

  const text = await backendResponse.text()
  const contentType =
    backendResponse.headers.get('content-type') ?? 'application/json'

  return new NextResponse(text, {
    status: backendResponse.status,
    headers: { 'content-type': contentType },
  })
}
