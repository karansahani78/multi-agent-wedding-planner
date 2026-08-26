/**
 * Types mirroring the REAL Spring Boot backend contract.
 *
 * Source of truth:
 *   POST /api/weddings/plan
 *   Request  DTO: WeddingRequest        (model/WeddingRequest.java)
 *   Response DTO: WeddingPlan            (model/WeddingPlan.java)
 *   Nested   DTO: WeddingRequirements    (model/WeddingRequirements.java)
 *
 * Nothing here is invented. Fields map 1:1 with the Java records.
 */

/** POST body for /api/weddings/plan */
export interface WeddingRequest {
  message: string
}

/** Structured requirements extracted by the Requirement Agent. */
export interface WeddingRequirements {
  location: string | null
  date: string | null
  budget: number | null
  currency: string | null
  guestCount: number | null
  weddingStyle: string | null
  foodPreference: string | null
  additionalRequirements: string | null
}

/** Full plan returned by the backend after the workflow completes. */
export interface WeddingPlan {
  requirements: WeddingRequirements
  research: string
  recommendations: string
}

/** Error surfaced by the proxy / backend. Carries the real HTTP status. */
export interface ApiError {
  status: number
  message: string
}

/**
 * Agent lifecycle states.
 *
 * The backend is a single synchronous request and does NOT expose
 * per-agent telemetry, so today only these transitions are genuinely
 * observable from the request lifecycle:
 *   idle      -> before a request is sent
 *   active    -> a request is in flight (the whole workflow is running)
 *   completed -> the backend returned a plan (every agent's output exists)
 *   error     -> the backend/request failed
 */
export type AgentStatus = 'idle' | 'active' | 'completed' | 'error'

/** Overall workflow status derived from the request lifecycle. */
export type WorkflowStatus = 'idle' | 'active' | 'completed' | 'error'

/**
 * Event-driven abstraction so real streaming (SSE / WebSocket) can be
 * wired in later WITHOUT changing the graph/animation layer.
 *
 * Today the API service only emits the coarse lifecycle events below.
 * When the backend starts exposing granular agent events, add variants
 * like { type: 'AGENT_STARTED'; agentId } and the graph will react.
 */
export type WorkflowEvent =
  | { type: 'WORKFLOW_STARTED'; message: string }
  | { type: 'WORKFLOW_COMPLETED'; plan: WeddingPlan }
  | { type: 'WORKFLOW_FAILED'; error: ApiError }
