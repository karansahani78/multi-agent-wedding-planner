/**
 * Static definition of the REAL agent workflow.
 *
 * Derived directly from the backend orchestration in
 * WeddingPlannerAgent.createPlan():
 *
 *   userMessage
 *     -> RequirementAgent.extractRequirements()   (Requirement Agent)
 *     -> ResearchAgent.research()                 (Research Agent, uses WebSearchTool)
 *     -> WeddingPlannerAgent.generateRecommendations()  (Wedding Planner Agent)
 *     -> WeddingPlan
 *
 * Every node and edge below corresponds to something that actually
 * exists in the Java source. No invented agents, tools, or links.
 */

export type NodeKind = 'input' | 'agent' | 'tool' | 'output'

export interface AgentNodeDef {
  id: string
  kind: NodeKind
  /** Display label. */
  label: string
  /** Backend class this node represents (for the detail panel). */
  source: string
  /** Short factual description of what this component does. */
  description: string
  /** Which field of WeddingPlan this node produces, if any. */
  outputField?: 'requirements' | 'research' | 'recommendations'
  /** Tools used by this node (real). */
  tool?: string
  position: { x: number; y: number }
}

export interface AgentEdgeDef {
  id: string
  source: string
  target: string
  /** What data travels along this edge. */
  label: string
  /** A tool-call edge (research agent <-> web search tool). */
  tool?: boolean
}

export const AGENT_NODES: AgentNodeDef[] = [
  {
    id: 'user-request',
    kind: 'input',
    label: 'User Request',
    source: 'WeddingRequest.message',
    description:
      'The raw wedding description submitted by the user. Sent to POST /api/weddings/plan.',
    position: { x: 0, y: 160 },
  },
  {
    id: 'requirement-agent',
    kind: 'agent',
    label: 'Requirement Agent',
    source: 'RequirementAgent',
    description:
      'Extracts structured wedding requirements from the user message using the chat model. Returns null for anything not stated.',
    outputField: 'requirements',
    position: { x: 300, y: 160 },
  },
  {
    id: 'research-agent',
    kind: 'agent',
    label: 'Research Agent',
    source: 'ResearchAgent',
    description:
      'Researches the wedding market for the extracted requirements. Calls the Web Search Tool when live external information is needed.',
    outputField: 'research',
    tool: 'Web Search Tool',
    position: { x: 600, y: 160 },
  },
  {
    id: 'web-search-tool',
    kind: 'tool',
    label: 'Web Search Tool',
    source: 'WebSearchTool',
    description:
      'Live web search via OpenRouter. Invoked by the Research Agent to fetch current venues, prices, vendors and trends.',
    position: { x: 600, y: 360 },
  },
  {
    id: 'wedding-planner-agent',
    kind: 'agent',
    label: 'Wedding Planner Agent',
    source: 'WeddingPlannerAgent',
    description:
      'Orchestrates the workflow and produces the final plan from the requirements and research. Organizes overview, budget, venues, vendors and next steps.',
    outputField: 'recommendations',
    position: { x: 900, y: 160 },
  },
  {
    id: 'final-plan',
    kind: 'output',
    label: 'Final Plan',
    source: 'WeddingPlan',
    description:
      'The complete WeddingPlan returned by the backend: requirements, research and recommendations.',
    position: { x: 1200, y: 160 },
  },
]

export const AGENT_EDGES: AgentEdgeDef[] = [
  {
    id: 'e-user-requirement',
    source: 'user-request',
    target: 'requirement-agent',
    label: 'user message',
  },
  {
    id: 'e-requirement-research',
    source: 'requirement-agent',
    target: 'research-agent',
    label: 'requirements',
  },
  {
    id: 'e-research-tool',
    source: 'research-agent',
    target: 'web-search-tool',
    label: 'tool call',
    tool: true,
  },
  {
    id: 'e-research-planner',
    source: 'research-agent',
    target: 'wedding-planner-agent',
    label: 'research',
  },
  {
    id: 'e-planner-result',
    source: 'wedding-planner-agent',
    target: 'final-plan',
    label: 'wedding plan',
  },
]

/** Agent nodes that participate in the running workflow (excludes input/output). */
export const WORKFLOW_AGENT_IDS = AGENT_NODES.filter(
  (n) => n.kind === 'agent' || n.kind === 'tool',
).map((n) => n.id)
