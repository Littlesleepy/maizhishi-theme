import { useState } from 'react'

import { MemoryMiniTabs } from '@/components/memory/MemoryMiniTabs'
import { MemoryTimelineEventDialog } from '@/components/memory/MemoryTimelineEventDialog'
import { Button } from '@/components/ui/button'
import { DataPanel } from '@/components/ui/surface'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import type { MemoryTimelineEventPayload } from '@/lib/memory-api'
import { NodeDetailDialog } from '@/routes/resource/knowledge-graph/GraphDialogs'
import { GraphVisualization } from '@/routes/resource/knowledge-graph/GraphVisualization'
import type {
  GraphData,
  GraphNode,
} from '@/routes/resource/knowledge-graph/types'

const miniTabs = [
  { value: 'episodes', label: '记忆片', description: '对话中提取的记忆片段' },
  { value: 'profiles', label: '画像', description: '对话参与者的长期画像' },
  { value: 'timeline', label: '时间线', description: '按时间排列的记忆记录' },
] as const

export function MemoryTabsExample() {
  return (
    <Tabs defaultValue="episodes">
      <MemoryMiniTabs items={miniTabs} />
      {miniTabs.map(({ value, description }) => (
        <TabsContent key={value} value={value}>
          <DataPanel>{description}</DataPanel>
        </TabsContent>
      ))}
    </Tabs>
  )
}

const timelineEvent: MemoryTimelineEventPayload = {
  event_id: 'preview-profile',
  event_type: 'profile_changed',
  category: 'profile',
  occurred_at: 1_794_875_400,
  chat_id: 'preview-chat',
  chat_name: '麦麦工作台',
  title: '画像变更',
  summary: '从聊天中提取了两条可用于后续对话的偏好。',
  object_count: 2,
  metadata: {
    reason: '示例对话中确认了新的长期偏好',
    profile_version: 3,
    previous_version: 2,
    profile_changes: {
      added: ['偏好淡金边框', '通常使用青白主题'],
      removed: ['主题选择未确认'],
    },
  },
  jump_target: { tab: 'profiles', params: { chat_id: 'preview-chat' } },
}

export function MemoryTimelineExample() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        查看画像变更
      </Button>
      <MemoryTimelineEventDialog
        event={open ? timelineEvent : null}
        categoryLabel="机器人画像"
        timeLabel="14:30"
        onClose={() => setOpen(false)}
        onJump={() => setOpen(false)}
      />
    </>
  )
}

const graph: GraphData = {
  nodes: [
    { id: 'bot', type: 'entity', content: '麦麦' },
    { id: 'style', type: 'entity', content: '青白色' },
    { id: 'theme', type: 'entity', content: '麦之诗' },
    {
      id: 'conversation',
      type: 'paragraph',
      content: '麦麦在工作台里展示主题的不同配色。',
    },
  ],
  edges: [
    {
      source: 'bot',
      target: 'theme',
      weight: 3,
      kind: 'relation',
      label: '预览',
    },
    {
      source: 'theme',
      target: 'style',
      weight: 2,
      kind: 'relation',
      label: '配色',
    },
    {
      source: 'conversation',
      target: 'theme',
      weight: 1,
      kind: 'mentions',
      label: '提到',
    },
  ],
}

export function KnowledgeGraphExample({ empty = false }: { empty?: boolean }) {
  const [selected, setSelected] = useState<GraphNode | null>(null)
  const [edge, setEdge] = useState('')
  return (
    <>
      <DataPanel className="h-96 min-w-0" padding="none">
        <GraphVisualization
          graphData={empty ? { nodes: [], edges: [] } : graph}
          onNodeClick={(_, node) =>
            setSelected(graph.nodes.find(({ id }) => id === node.id) ?? null)
          }
          onEdgeClick={(_, relation) =>
            setEdge(String(relation.label ?? '已选中关系'))
          }
        />
      </DataPanel>
      {edge && (
        <p className="text-muted-foreground mt-2 text-sm" role="status">
          已选中关系：{edge}
        </p>
      )}
      <NodeDetailDialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null)
        }}
        selectedNodeData={selected}
        nodeDetail={null}
      />
    </>
  )
}
