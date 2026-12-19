import { useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { TooltipProvider } from '@/components/ui/tooltip'
import type { ModelTestResult } from '@/lib/config-api'
import { AddModelMenu } from '@/routes/config/model/components/AddModelMenu'
import { ModelCardList } from '@/routes/config/model/components/ModelCardList'
import { ModelTable } from '@/routes/config/model/components/ModelTable'
import type { ModelInfo } from '@/routes/config/model/types'
import { ProviderSidebar } from '@/routes/config/modelProvider/ProviderSidebar'
import type { APIProvider } from '@/routes/config/modelProvider/types'

const sampleModels: ModelInfo[] = [
  {
    name: '夜蓝对话',
    model_identifier: 'preview/dialogue-visual-v1',
    api_provider: '麦麦实验室',
    model_type: 'llm',
    price_in: 0.2,
    price_out: 1.25,
    cache_price_in: 0.03,
    visual: true,
  },
  {
    name: '青白嵌入',
    model_identifier: 'preview/text-embedding-with-a-long-model-identifier',
    api_provider: '麦麦实验室',
    model_type: 'embedding',
    price_in: null,
    price_out: null,
  },
  {
    name: '图像索引',
    model_identifier: 'preview/image-embedding',
    api_provider: '示例模型厂商',
    model_type: 'image_embedding',
    price_in: 1,
    price_out: null,
  },
]

const successfulTest: ModelTestResult = {
  success: true,
  model_name: '夜蓝对话',
  visual_tested: true,
  tool_call_ok: true,
  response: '测试通过',
  reasoning: '',
  tool_calls: [],
  latency_ms: 820,
  error: null,
  prompt_tokens: 87,
  completion_tokens: 15,
  total_tokens: 102,
}

export function ModelListExample({
  state = 'ready',
}: {
  state?: 'ready' | 'empty' | 'testing' | 'error'
}) {
  const [models, setModels] = useState(state === 'empty' ? [] : sampleModels)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [editIndex, setEditIndex] = useState<number | null>(null)
  const [draft, setDraft] = useState('')
  const [notice, setNotice] = useState('')
  const [results, setResults] = useState(
    () =>
      new Map<string, ModelTestResult>(
        state === 'error'
          ? [
              [
                sampleModels[0].name,
                { ...successfulTest, success: false, error: '示例：连接超时' },
              ],
            ]
          : []
      )
  )
  const filtered = models.filter((model) =>
    `${model.name} ${model.model_identifier}`.includes(search.trim())
  )
  const selectedModel = editIndex === null ? undefined : models[editIndex]
  const shared = {
    paginatedModels: filtered,
    allModels: models,
    searchQuery: search,
    testingModels: new Set(state === 'testing' ? [sampleModels[0].name] : []),
    modelTestResults: results,
    isModelUsed: (name: string) => name === sampleModels[0].name,
    getModelTasks: (name: string) =>
      name === sampleModels[0].name ? ['回复'] : [],
    onEdit: (model: ModelInfo, index: number) => {
      setEditIndex(index)
      setDraft(model.name)
    },
    onDelete: (index: number) => {
      setModels((current) => current.filter((_, row) => row !== index))
      setSelected(new Set())
    },
    onTest: (name: string) => {
      setResults((current) =>
        new Map(current).set(name, { ...successfulTest, model_name: name })
      )
      setNotice(`${name}：示例测试通过`)
    },
  }
  return (
    <TooltipProvider>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Input
            className="min-w-40 flex-1"
            aria-label="搜索模型"
            placeholder="搜索模型…"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setSelected(new Set())
            }}
          />
          <AddModelMenu
            disabled={false}
            onAdd={(type) =>
              setNotice(`选择了${type === 'llm' ? ' LLM' : '嵌入'}模型`)
            }
          />
        </div>
        <ModelCardList {...shared} />
        <ModelTable
          {...shared}
          filteredModels={filtered}
          selectedModels={selected}
          onToggleSelection={(index) =>
            setSelected((current) => {
              const next = new Set(current)
              if (next.has(index)) next.delete(index)
              else next.add(index)
              return next
            })
          }
          onToggleSelectAll={() =>
            setSelected((current) =>
              current.size === filtered.length
                ? new Set()
                : new Set(filtered.map((model) => models.indexOf(model)))
            )
          }
        />
        {notice && (
          <p className="text-muted-foreground text-sm" role="status">
            {notice}
          </p>
        )}
      </div>
      <Dialog
        open={selectedModel !== undefined}
        onOpenChange={(next) => {
          if (!next) setEditIndex(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>编辑示例模型</DialogTitle>
            <DialogDescription>
              {selectedModel?.model_identifier}
            </DialogDescription>
          </DialogHeader>
          <Label htmlFor="preview-model-name">模型名称</Label>
          <Input
            id="preview-model-name"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
          <DialogFooter>
            <Button
              disabled={!draft.trim()}
              onClick={() => {
                setModels((current) =>
                  current.map((model, index) =>
                    index === editIndex
                      ? { ...model, name: draft.trim() }
                      : model
                  )
                )
                setEditIndex(null)
              }}
            >
              保存名称
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}

const providers: APIProvider[] = [
  {
    name: '麦麦实验室',
    base_url: 'https://example.invalid/v1',
    api_key: '',
    client_type: 'openai',
  },
  {
    name: '示例模型厂商',
    base_url: 'https://example.invalid/models',
    api_key: '',
    client_type: 'openai',
  },
]

export function ProviderListExample({ empty = false }: { empty?: boolean }) {
  const [provider, setProvider] = useState('')
  const [notice, setNotice] = useState('')
  return (
    <div className="w-full max-w-sm space-y-3">
      <ProviderSidebar
        providers={empty ? [] : providers}
        modelCounts={
          new Map(
            empty
              ? []
              : [
                  ['麦麦实验室', 2],
                  ['示例模型厂商', 1],
                ]
          )
        }
        selectedProvider={provider}
        testingProviders={new Set()}
        testResults={new Map()}
        onSelectProvider={setProvider}
        onAdd={() =>
          setNotice('正式页面中的厂商编辑器会读取可用的客户端类型。')
        }
      />
      {notice && (
        <p className="text-muted-foreground text-sm" role="status">
          {notice}
        </p>
      )}
    </div>
  )
}
