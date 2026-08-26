'use client'

import { useMemo } from 'react'
import {
  Background,
  BackgroundVariant,
  Controls,
  ReactFlow,
  type Edge,
  type Node,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { AGENT_EDGES, AGENT_NODES } from '@/lib/graph'
import type { AgentStatus } from '@/lib/types'
import { AgentNode, type AgentNodeData } from './agent-node'
import { FlowEdge, type FlowEdgeData } from './flow-edge'

const nodeTypes = { agent: AgentNode }
const edgeTypes = { flow: FlowEdge }

interface AgentGraphProps {
  nodeStatuses: Record<string, AgentStatus>
  selectedId: string | null
  onSelect: (id: string) => void
}

export function AgentGraph({
  nodeStatuses,
  selectedId,
  onSelect,
}: AgentGraphProps) {
  const nodes = useMemo<Node<AgentNodeData>[]>(
    () =>
      AGENT_NODES.map((n) => ({
        id: n.id,
        type: 'agent',
        position: n.position,
        selected: selectedId === n.id,
        data: {
          label: n.label,
          source: n.source,
          kind: n.kind,
          tool: n.tool,
          outputField: n.outputField,
          status: nodeStatuses[n.id] ?? 'idle',
        },
      })),
    [nodeStatuses, selectedId],
  )

  const edges = useMemo<Edge<FlowEdgeData>[]>(
    () =>
      AGENT_EDGES.map((e) => {
        // An edge is "active" only when BOTH endpoints are active, and
        // "completed" when both are completed — derived from real node state.
        const src = nodeStatuses[e.source] ?? 'idle'
        const tgt = nodeStatuses[e.target] ?? 'idle'
        const status: AgentStatus =
          src === 'error' || tgt === 'error'
            ? 'error'
            : src === 'completed' && tgt === 'completed'
              ? 'completed'
              : src === 'active' || tgt === 'active'
                ? 'active'
                : 'idle'
        return {
          id: e.id,
          source: e.source,
          target: e.target,
          type: 'flow',
          data: { label: e.label, tool: e.tool, status },
        }
      }),
    [nodeStatuses],
  )

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      onNodeClick={(_, node) => onSelect(node.id)}
      fitView
      fitViewOptions={{ padding: 0.2 }}
      minZoom={0.4}
      maxZoom={1.75}
      proOptions={{ hideAttribution: true }}
      nodesDraggable={false}
      nodesConnectable={false}
      className="bg-background"
    >
      <Background
        variant={BackgroundVariant.Dots}
        gap={22}
        size={1}
        color="var(--border)"
      />
      <Controls showInteractive={false} position="bottom-right" />
    </ReactFlow>
  )
}
