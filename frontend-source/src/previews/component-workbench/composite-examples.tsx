import { useState } from 'react'
import { Board, BoardGrid, BoardModule } from '@/components/ui/board'
import { Button } from '@/components/ui/button'
import { DataPanel } from '@/components/ui/surface'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { FormSection } from '@/components/ui/form-section'
import { OverviewSection } from '@/routes/statistics/sections/OverviewSection'
import { ReliabilitySection } from '@/routes/statistics/sections/ReliabilitySection'
import { DistributionSection } from '@/routes/statistics/sections/DistributionSection'
import {
  ObservationCacheBody,
  ObservationModelsBody,
} from '@/routes/observation/ObservationDataCards'
import type { DetailedStatisticsPeriod } from '@/routes/statistics/types'
import '@/styles/statistics.css'
import '@/styles/observation.css'
import type { WorkbenchExample } from './types'

function statisticsFixture(empty: boolean): DetailedStatisticsPeriod {
  const n = (value: number) => (empty ? 0 : value)
  const summary = {
    online_time: n(43200),
    total_messages: n(542),
    total_replies: n(421),
    total_requests: n(630),
    total_tokens: n(843000),
    input_tokens: n(723000),
    output_tokens: n(120000),
    cache_hit_tokens: n(451000),
    cache_miss_tokens: n(272000),
    cache_hit_rate: empty ? null : 0.624,
    total_cost: n(12.87),
    cost_per_100_messages: n(2.37),
    cost_per_100_messages_excluding_replies: n(10.64),
    cost_per_100_replies: n(3.05),
    cost_per_hour: n(1.07),
    tokens_per_hour: n(70250),
  }
  const entry = {
    name: '示例对话模型',
    is_embedding: false,
    request_count: n(630),
    input_tokens: n(723000),
    output_tokens: n(120000),
    total_tokens: n(843000),
    cache_hit_tokens: n(451000),
    cache_miss_tokens: n(272000),
    cache_hit_rate: empty ? null : 0.624,
    total_cost: n(12.87),
    avg_time_cost: n(0.82),
    std_time_cost: n(0.12),
    avg_calls_per_reply: empty ? null : 1.5,
    avg_tokens_per_reply: empty ? null : 2002,
    avg_tokens_per_call: empty ? null : 1338,
    attempt_count: n(644),
    failure_count: n(14),
  }
  const costRows = empty ? [] : [{ name: '示例对话模型', value: 12.87 }]
  const tokenRows = empty ? [] : [{ name: '示例对话模型', value: 843000 }]
  const rows = (amount: number) =>
    Array.from({ length: 24 }, (_, i) => n(amount + ((i % 5) * amount) / 10))
  return {
    key: 'last_24h',
    start_time: '2026-11-16T08:00:00',
    end_time: '2026-11-17T08:00:00',
    summary,
    previous_summary: empty ? null : { ...summary, total_cost: 10.4, total_requests: 592 },
    models: empty ? [] : [entry],
    modules: [],
    task_groups: [],
    request_types: [],
    chats: [],
    distributions: {
      owner_tokens: tokenRows,
      model_tokens: tokenRows,
      module_tokens: tokenRows,
      request_type_tokens: tokenRows,
      chat_tokens: tokenRows,
      owner_costs: costRows,
      model_costs: costRows,
      module_costs: costRows,
      request_type_costs: costRows,
      chat_messages: [],
      chat_costs: costRows,
    },
    reliability: {
      coverage_start: '2026-11-16T08:00:00',
      truncated: false,
      attempt_count: n(644),
      failure_count: n(14),
      failure_rate: empty ? null : 14 / 644,
      avg_success_duration: empty ? null : 0.82,
      by_model: empty
        ? []
        : [
            {
              name: '示例对话模型',
              attempt_count: 644,
              failure_count: 14,
              failure_rate: 14 / 644,
              avg_success_duration: 0.82,
            },
          ],
      by_provider: [],
      by_task: [],
    },
    trend: {
      start_time: '2026-11-16T08:00:00',
      bucket_minutes: 60,
      truncated: false,
      time_labels: Array.from(
        { length: 24 },
        (_, i) => `2026-11-16T${String(i).padStart(2, '0')}:00:00`
      ),
      costs: rows(0.45),
      tokens: rows(30000),
      requests: rows(24),
      messages: rows(20),
      attempts: rows(26),
      failures: rows(1),
      cost_by_model: {},
      tokens_by_model: {},
      requests_by_model: {},
      cost_by_module: {},
      message_by_chat: {},
      heatmap_messages: Array.from({ length: 7 }, () => Array(24).fill(0)),
      heatmap_costs: Array.from({ length: 7 }, () => Array(24).fill(0)),
    },
  }
}

function DetailedStatistics({
  section,
  empty = false,
}: {
  section: 'overview' | 'reliability' | 'distribution'
  empty?: boolean
}) {
  const [selected, setSelected] = useState('')
  const period = statisticsFixture(empty)
  return (
    <div data-statistics-page="true">
      <Board sections>
        {section === 'overview' && (
          <OverviewSection
            period={period}
            locale="zh-CN"
            compare
            onShowModels={() => setSelected('模型明细')}
          />
        )}
        {section === 'reliability' && <ReliabilitySection period={period} locale="zh-CN" />}
        {section === 'distribution' && (
          <DistributionSection
            period={period}
            locale="zh-CN"
            onSelect={(_, name) => setSelected(name)}
          />
        )}
      </Board>
      {selected && <p className="mt-3 text-sm">已选择：{selected}</p>}
    </div>
  )
}

function NestedSurfaces() {
  return (
    <div className="mzs-workbench grid gap-5 lg:grid-cols-2">
      <FormSection title="设置分区与内层卡片">
        <Card variant="flat" className="p-4">
          <p className="mb-3">主题与背景设置</p>
          <Button variant="outline">选择背景</Button>
        </Card>
        <DataPanel className="mt-3">
          <p>普通内容继承当前面板材质。</p>
        </DataPanel>
      </FormSection>
      <Card>
        <CardHeader>
          <CardTitle>公共卡片与数据区</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <DataPanel>
            <p>普通数据区</p>
          </DataPanel>
          <DataPanel inset>
            <p>显式内嵌的数据区</p>
          </DataPanel>
          <Card variant="flat" className="p-3">
            平面子卡片
          </Card>
        </CardContent>
      </Card>
    </div>
  )
}

export const compositeExamples: WorkbenchExample[] = [
  {
    id: 'observation-data-cards',
    name: '麦麦观察 · 缓存与模型',
    category: '业务页面',
    source: 'routes/observation/ObservationDataCards.tsx',
    styles: [
      'styles/observation.css',
      'styles/orchis-board.css',
      'styles/orchis-observation.css',
      'styles/orchis-observation-layout.css',
    ],
    pages: ['/'],
    description: '使用正式主页的缓存命中与模型分布内容，保留实际外壳及响应式布局。',
    states: ['data', 'empty'].map((state) => ({
      id: state,
      label: state === 'data' ? '有数据' : '空数据',
      render: () => (
        <div data-observation-shell="true">
          <div data-orchis-home-shell="true">
            <div data-observation-home="true">
              <div data-observation-board-row="true">
                <Board sections>
                  <BoardGrid className="orchis-observation-grid">
                    <BoardModule code="CACHE" title="Prompt 缓存" span={6} data-orchis-card="cache">
                      <ObservationCacheBody
                        summary={
                          state === 'data'
                            ? { cache_hit_rate: 0.624, core_cache_hit_rate: 0.73 }
                            : undefined
                        }
                        pending="—"
                      />
                    </BoardModule>
                    <BoardModule code="MODELS" title="模型分布" span={6} data-orchis-card="models">
                      <ObservationModelsBody
                        models={{
                          rows:
                            state === 'data'
                              ? [
                                  { name: '示例对话模型', value: 52 },
                                  { name: '示例视觉模型', value: 36 },
                                  { name: '示例嵌入模型', value: 12 },
                                ]
                              : [],
                          total: state === 'data' ? 100 : 0,
                        }}
                        pending="—"
                      />
                    </BoardModule>
                  </BoardGrid>
                </Board>
              </div>
            </div>
          </div>
        </div>
      ),
    })),
  },
  ...(['overview', 'reliability', 'distribution'] as const).map((section) => ({
    id: `statistics-${section}`,
    name: {
      overview: '详细统计 · 概览组合',
      reliability: '详细统计 · 可靠性组合',
      distribution: '详细统计 · 分布组合',
    }[section],
    category: '业务页面',
    source: `routes/statistics/sections/${{ overview: 'Overview', reliability: 'Reliability', distribution: 'Distribution' }[section]}Section.tsx`,
    styles: ['styles/orchis-board.css', 'styles/statistics.css'],
    pages: ['/statistics'],
    description: '直接使用正式统计页的完整模块，检查框体层级、读数、图表和内部交互。',
    states: [
      { id: 'data', label: '有数据', render: () => <DetailedStatistics section={section} /> },
      {
        id: 'empty',
        label: '空数据',
        render: () => <DetailedStatistics section={section} empty />,
      },
    ],
  })),
  {
    id: 'nested-surfaces',
    name: '设置与数据面板嵌套',
    category: '面板与容器',
    source: 'components/ui/card.tsx',
    styles: ['styles/orchis-components.css'],
    pages: ['/settings', '/bots'],
    description: '同时检查普通卡片、平面子卡片、普通数据与显式内嵌数据，避免重复外框。',
    states: [{ id: 'default', label: '真实容器嵌套', render: () => <NestedSurfaces /> }],
  },
]
