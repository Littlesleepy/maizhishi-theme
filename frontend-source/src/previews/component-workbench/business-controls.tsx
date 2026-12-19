import { FileText, MessageSquare, Settings2 } from 'lucide-react'
import { useState } from 'react'

import { ComponentCSSEditor } from '@/components/component-css-editor'
import { DynamicConfigForm } from '@/components/dynamic-form'
import { MemoryFactEditorDialog } from '@/components/memory/MemoryFactEditorDialog'
import { Button } from '@/components/ui/button'
import { useTheme } from '@/components/use-theme'
import { GlobalLearningSettings } from '@/routes/config/bot/GlobalLearningSettings'
import { HitokotoEditorDialog } from '@/routes/home/HitokotoEditorDialog'
import { QuickShortcutsDialog } from '@/routes/home/QuickShortcutsDialog'
import type { QuickShortcutDefinition } from '@/routes/home/types'
import type { ConfigSchema } from '@/types/config-schema'

const schema: ConfigSchema = {
  className: 'preview',
  classDoc: '回复配置',
  fields: [
    {
      name: 'nickname',
      label: '昵称',
      description: '对话中显示的名字',
      type: 'string',
      required: true,
    },
    {
      name: 'enabled',
      label: '启用视觉',
      description: '让麦麦理解对话中的图片',
      type: 'boolean',
      required: false,
      'x-widget': 'switch',
    },
    {
      name: 'reply_length',
      label: '回复长度',
      description: '默认回复长度',
      type: 'integer',
      minValue: 1,
      maxValue: 25,
      required: false,
      'x-widget': 'slider',
    },
    {
      name: 'scope',
      label: '应用范围',
      description: '选择应用配置的场景',
      type: 'select',
      options: ['私聊', '群聊'],
      required: true,
    },
    {
      name: 'prompt',
      label: '回复提示词',
      description: '指定语气和表达方式',
      type: 'textarea',
      required: false,
    },
    {
      name: 'protocol',
      label: '协议',
      description: '由接入方式决定',
      type: 'string',
      required: false,
      readOnly: true,
    },
  ],
}

export function DynamicFieldsExample({ empty = false }: { empty?: boolean }) {
  const [values, setValues] = useState<Record<string, unknown>>(
    empty
      ? {}
      : {
          nickname: '麦麦',
          enabled: true,
          reply_length: 8,
          scope: '私聊',
          prompt: '保持自然、简洁的对话节奏。',
          protocol: 'WebSocket',
        }
  )
  return (
    <DynamicConfigForm
      schema={schema}
      values={values}
      onChange={(field, value) =>
        setValues((current) => ({ ...current, [field]: value }))
      }
    />
  )
}

export function LearningSwitchesExample({
  enabled = true,
}: {
  enabled?: boolean
}) {
  const initial = () => ({
    learning_list: [
      {
        platform: '',
        item_id: '',
        type: 'group',
        use: enabled,
        learn: enabled,
      },
    ],
  })
  const [values, setValues] = useState<Record<string, Record<string, unknown>>>(
    {
      expression: initial(),
      jargon: initial(),
    }
  )
  return (
    <GlobalLearningSettings
      values={values}
      sections={['expression', 'jargon']}
      onChange={(section, rules) =>
        setValues((current) => ({
          ...current,
          [section]: { learning_list: rules },
        }))
      }
    />
  )
}

export function CSSExample({
  warning = false,
  disabled = false,
}: {
  warning?: boolean
  disabled?: boolean
}) {
  const [css, setCSS] = useState(
    warning
      ? '@import "example.css";\n\n.card { color: currentColor; }'
      : '.card {\n  color: currentColor;\n}'
  )
  return (
    <ComponentCSSEditor
      componentId="card"
      value={css}
      onChange={setCSS}
      disabled={disabled}
    />
  )
}

const shortcuts: QuickShortcutDefinition[] = [
  {
    id: 'route:logs',
    category: 'monitor',
    label: '查看日志',
    description: '检查运行日志和回复记录',
    icon: FileText,
    href: '/logs',
  },
  {
    id: 'route:model-list',
    category: 'config',
    label: '模型列表',
    description: '查看当前可用的模型',
    icon: Settings2,
    href: '/config/model',
  },
  {
    id: 'route:chat',
    category: 'system',
    label: '麦麦聊天',
    description: '打开本地聊天',
    icon: MessageSquare,
    href: '/chat',
  },
]

export function ShortcutsExample({ empty = false }: { empty?: boolean }) {
  const { themeConfig } = useTheme()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState(empty ? '无匹配项' : '')
  const [selected, setSelected] = useState<string[]>([shortcuts[0].id])
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        自定义快捷入口
      </Button>
      <QuickShortcutsDialog
        orchis={themeConfig.dashboardStyle === 'orchis'}
        shortcuts={{
          quickShortcutIds: selected,
          quickShortcutDialogOpen: open,
          setQuickShortcutDialogOpen: setOpen,
          quickShortcutSearch: query,
          setQuickShortcutSearch: setQuery,
          isPluginShortcutsLoading: false,
          filteredQuickShortcutOptions: shortcuts.filter(
            ({ label, description }) =>
              `${label} ${description}`.includes(query.trim())
          ),
          toggleQuickShortcut: (id, checked) =>
            setSelected((current) =>
              checked
                ? [...current, id]
                : current.filter((value) => value !== id)
            ),
          resetQuickShortcuts: () => setSelected([shortcuts[0].id]),
        }}
      />
    </>
  )
}

export function HitokotoExample({ empty = false }: { empty?: boolean }) {
  const [settings, setSettings] = useState({
    defaultEnabled: true,
    customItems: empty
      ? []
      : [
          {
            id: 'preview',
            content: '循着银线，与你再次相逢。',
            source: '麦之诗',
          },
        ],
  })
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        编辑一言
      </Button>
      {open && (
        <HitokotoEditorDialog
          initialSettings={settings}
          onOpenChange={setOpen}
          onSave={async (next) => setSettings(next)}
        />
      )}
    </>
  )
}

export function MemoryFactExample({ saving = false }: { saving?: boolean }) {
  const [open, setOpen] = useState(false)
  const [result, setResult] = useState('')
  return (
    <div className="space-y-3">
      <Button variant="outline" onClick={() => setOpen(true)}>
        新增结构化事实
      </Button>
      {result && (
        <p role="status" className="text-muted-foreground text-sm">
          {result}
        </p>
      )}
      {open && (
        <MemoryFactEditorDialog
          open={open}
          onOpenChange={setOpen}
          record={null}
          saving={saving}
          onSubmit={(value) => {
            setResult(`示例事实：${value.fact_key} · ${value.value_text}`)
            setOpen(false)
          }}
        />
      )}
    </div>
  )
}
