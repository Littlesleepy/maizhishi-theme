/* eslint-disable react-refresh/only-export-components -- Offline example definitions and their renderers. */
import { useState } from 'react'
import { AgentPermissionCards } from '@/components/agent/AgentPermissionCards'
import { AgentHistoryItem } from '@/components/agent/AgentWorkspace'
import { Button } from '@/components/ui/button'
import { StatefulButton, type StatefulButtonStatus } from '@/components/ui/stateful-button'
import { VirtualList } from '@/components/ui/virtual-list'
import { SelectionListItem } from '@/components/ui/selection-list-item'
import { ActionBar } from '@/components/ui/action-bar'
import { MultiSelectChips } from '@/components/ui/multi-select-chips'
import { BatchAddModelsDialog } from '@/routes/config/model/components/BatchAddModelsDialog'
import { SpeechTemplateFields } from '@/routes/config/model/components/SpeechTemplateForm'
import type { ModelInfo } from '@/routes/config/model/types'
import type { APIProvider } from '@/routes/config/modelProvider/types'
import { PromptDirectory } from '@/routes/config/PromptDirectory'
import type { AgentPendingPermission } from '@/lib/agent-api'
import type { PromptFileInfo } from '@/lib/prompt-api'
import type { WorkbenchExample } from './types'

const models = [
  'chat-small',
  'text-embedding',
  'vision-instruct-2026-12-long-release-name',
  'deepseek-tts',
].map((id, i) => ({ id, name: ['对话模型', '嵌入模型', '长名称视觉模型', '语音合成'][i] }))
const model: ModelInfo = {
  name: '语音合成',
  api_provider: '示例厂商',
  model_type: 'tts',
  model_identifier: 'deepseek-tts',
  price_in: null,
  price_out: null,
}

function Batch({ initial }: { initial: string }) {
  const [state, setState] = useState(initial)
  const [open, setOpen] = useState(true)
  const [saved, setSaved] = useState(0)
  return (
    <div className="space-y-3">
      <Button onClick={() => setOpen(true)}>批量添加模型</Button>
      <p role="status">{saved ? '示例已添加 ' + saved + ' 个模型' : '仅在本地演示添加流程'}</p>
      <BatchAddModelsDialog
        open={open}
        onOpenChange={setOpen}
        providerName="示例厂商"
        existingModels={[model]}
        availableModels={state === 'ready' ? models : []}
        loading={state === 'loading'}
        error={state === 'error' ? '示例厂商暂时无响应，请刷新重试。' : null}
        onRefresh={() => setState('ready')}
        onConfirm={async (items) => {
          setSaved(items.length)
          return { added: items.length, skipped: 0 }
        }}
      />
    </div>
  )
}

function Speech({ synthesis }: { synthesis: boolean }) {
  const [value, setValue] = useState<ModelInfo>(
    synthesis
      ? model
      : { ...model, name: '语音识别', model_type: 'asr', model_identifier: 'deepseek-asr' }
  )
  const [draft, setDraft] = useState<APIProvider | null>(null)
  return (
    <div className="max-w-2xl space-y-4">
      <SpeechTemplateFields
        model={value}
        providers={[
          {
            name: model.api_provider,
            base_url: 'https://api.deepseek.com',
            client_type: 'openai',
            api_key: '',
          },
        ]}
        draftProvider={draft}
        formats={{ plugins: [], error: '' }}
        offline
        errors={{}}
        onChange={(next, provider) => {
          setValue(next)
          setDraft(provider)
        }}
        onCreateProvider={async (provider) => provider}
      />
      {synthesis && <small>离线样例可以切换音色，试听需在 WebUI 中使用已配置的服务。</small>}
    </div>
  )
}
const files: PromptFileInfo[] = [
  'chat/persona.txt',
  'chat/expression.txt',
  'agent/tools.txt',
  'vision/long-description-for-image-content.txt',
].map((name, index) => ({
  name,
  relative_path: name,
  size: 120,
  modified_at: 1760000000,
  display_name: ['角色设定', '表达风格', '工具调用', '图片内容与上下文识别的长标题示例'][index],
  advanced: false,
  description: '模板目录示例',
  customized: index === 1,
  custom_version_count: index === 1 ? 1 : 0,
}))
function Directory() {
  const [selected, setSelected] = useState(files[0])
  return (
    <div className="grid min-w-0 gap-4 sm:grid-cols-2" data-orchis-resource="prompts">
      <div data-prompt-file-pane="true" className="min-w-0 border p-2">
        <PromptDirectory
          files={files}
          selectedFile={selected}
          filtering={false}
          onSelect={setSelected}
        />
      </div>
      <div className="min-w-0 space-y-2 p-3" data-prompt-editor="true">
        <h3 data-prompt-title="true">{selected.display_name}</h3>
        <code className="break-all">{selected.name}</code>
      </div>
    </div>
  )
}

const examplePermission: AgentPendingPermission = {
  request_id: 'sample',
  chat_id: 'local',
  scope_key: 'local',
  chat_name: '示例会话',
  session_id: 'preview',
  tool_call_id: 'file',
  tool_kind: 'edit',
  title: '保存示例草稿',
  detail: '整理选中的文字并保存到示例文件。',
  changed_paths: ['notes/example.md'],
  paths_unknown: false,
  within_workspace: true,
  created_at: 0,
  waiting_sec: 0,
  options: ['allow_once', 'reject_once', 'allow_always', 'reject_always'].map((kind) => ({
    kind,
    option_id: kind,
    name: kind,
  })),
}
function Permission({ outside = false, busy = false }) {
  const [result, setResult] = useState('')
  return result ? (
    <div className="flex items-center gap-3">
      <span role="status">{result}</span>
      <Button variant="outline" onClick={() => setResult('')}>
        重置
      </Button>
    </div>
  ) : (
    <AgentPermissionCards
      permissions={[{ ...examplePermission, within_workspace: !outside }]}
      disabled={busy}
      resolveScopeLabel={(_, name) => name}
      onRespond={(_, decision) =>
        setResult(
          '本地演示 · ' +
            {
              allow_once: '本次允许',
              allow_always: '始终允许',
              reject_once: '本次拒绝',
              reject_always: '始终拒绝',
            }[decision]
        )
      }
    />
  )
}
function Plan({ failed = false }) {
  return (
    <div className="space-y-3">
      <AgentHistoryItem
        item={{
          item_type: 'Plan',
          display_kind: 'plan',
          plan_entries: [
            { content: '选择示例文档', status: 'completed' },
            { content: '整理标题与目录', status: 'in_progress' },
            { content: '预览整理结果', status: 'pending' },
          ],
        }}
      />
      <AgentHistoryItem
        item={{
          item_type: 'ReasoningItem',
          text_parts: ['这里是可折叠的示例文本。', '仅用于检查段落间距和长文本换行。'],
        }}
      />
      <AgentHistoryItem
        item={{
          item_type: 'FunctionCallItem',
          tool_call: { func_name: 'read_example', args: { file: 'notes/example.md' } },
        }}
      />
      <AgentHistoryItem
        item={{
          item_type: 'FunctionCallOutputItem',
          tool_name: 'read_example',
          success: !failed,
          output: failed ? '示例文件未找到' : '示例文档已读取。',
        }}
      />
    </div>
  )
}
const rows = Array.from({ length: 500 }, (_, i) => '会话 ' + (i + 1))
function Bulk() {
  const [selected, setSelected] = useState(new Set(rows.slice(0, 2)))
  function toggle(id: string) {
    const next = new Set(selected)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelected(next)
  }
  return (
    <div className="flex h-96 min-h-0 flex-col gap-2">
      <MultiSelectChips
        options={rows.slice(0, 4).map((value) => ({ value, label: value }))}
        selected={selected}
        onToggle={toggle}
      />
      <VirtualList
        items={rows}
        getKey={(row) => row}
        estimateSize={() => 40}
        renderItem={(row) => (
          <SelectionListItem selected={selected.has(row)} onClick={() => toggle(row)}>
            {row}
          </SelectionListItem>
        )}
      />
      <ActionBar
        placement="inline"
        open={selected.size > 0}
        count={selected.size}
        onClear={() => setSelected(new Set())}
      >
        <Button size="sm" variant="outline" onClick={() => setSelected(new Set(rows))}>
          全选
        </Button>
      </ActionBar>
    </div>
  )
}
const category = '新版业务组件'
const styles = ['styles/orchis-business.css', 'styles/orchis-controls.css']
export const nextExamples: WorkbenchExample[] = [
  {
    id: 'model-batch',
    name: '批量添加模型',
    source: 'routes/config/model/components/BatchAddModelsDialog.tsx',
    category,
    styles,
    description: '搜索、选择模型和提交示例。可在空列表或异常下点刷新恢复。',
    states: ['ready', 'loading', 'empty', 'error'].map((id, i) => ({
      id,
      label: ['有数据', '加载中', '空列表', '获取失败'][i],
      render: () => <Batch initial={id} />,
    })),
  },
  {
    id: 'speech-templates',
    name: '语音模板与音色',
    source: 'routes/config/model/components/SpeechTemplateForm.tsx',
    category,
    styles,
    description: '使用正式模板与表单控件，离线模式不请求语音服务。',
    states: [
      { id: 'tts', label: '合成', render: () => <Speech synthesis /> },
      { id: 'asr', label: '识别', render: () => <Speech synthesis={false} /> },
    ],
  },
  {
    id: 'prompt-directory',
    name: '提示词目录与文件',
    source: 'routes/config/PromptDirectory.tsx',
    category,
    styles,
    description: '展开目录并切换选中的模板，检查长名称与自定义标记。',
    states: [{ id: 'selected', label: '已选文件', render: () => <Directory /> }],
  },
  {
    id: 'agent-permission',
    name: 'Agent 权限确认',
    source: 'components/agent/AgentPermissionCards.tsx',
    category,
    styles,
    pages: ['/chat'],
    description: '演示授权或拒绝的视觉反馈。选择仅存在于本样例中。',
    states: [
      { id: 'request', label: '等待确认', render: () => <Permission /> },
      { id: 'outside', label: '工作区外', render: () => <Permission outside /> },
      { id: 'busy', label: '处理中', render: () => <Permission busy /> },
    ],
  },
  {
    id: 'agent-plan',
    name: 'Agent 执行计划与工具调用',
    source: 'components/agent/AgentWorkspace.tsx',
    category,
    styles,
    pages: ['/chat'],
    description: '展开计划条目、工具输入与返回信息。',
    states: [
      { id: 'ok', label: '执行中', render: () => <Plan /> },
      { id: 'failed', label: '工具失败', render: () => <Plan failed /> },
    ],
  },
  {
    id: 'virtual-actions',
    name: '虚拟列表与批量操作',
    source: 'components/ui/virtual-list.tsx',
    category,
    styles,
    description: '500 行示例数据。滚动后勾选多行，检查操作条、计数与清空。',
    states: [{ id: 'selected', label: '多选', render: () => <Bulk /> }],
  },
  {
    id: 'action-status',
    name: '提交与保存反馈',
    source: 'components/ui/stateful-button.tsx',
    category,
    styles,
    description: '检查四种提交状态的图标、文字与对比度。',
    states: (['idle', 'loading', 'success', 'error'] as StatefulButtonStatus[]).map(
      (status, i) => ({
        id: status,
        label: ['待保存', '保存中', '已保存', '保存失败'][i],
        render: () => (
          <StatefulButton
            status={status}
            idleLabel="保存配置"
            loadingLabel="正在保存"
            successLabel="已保存"
            errorLabel="保存失败"
          />
        ),
      })
    ),
  },
]
