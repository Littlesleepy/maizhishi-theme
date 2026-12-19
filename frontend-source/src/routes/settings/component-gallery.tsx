import { useState, type ReactNode } from 'react'
import { useTheme } from '@/components/use-theme'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { SwitchField } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ComponentGalleryCanvas } from './component-gallery-canvas'
import { publicComponentExamples as allExamples } from './component-gallery-examples'

const categories = ['基础', '表单', '布局', '浮层', '反馈', '图表', '图标', '无障碍', '辅助模块']

export default function ComponentGallery({ heading }: { heading?: ReactNode }) {
  const { themeConfig, updateThemeConfig } = useTheme()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('全部')
  const [showInfo, setShowInfo] = useState(false)
  const normalizedQuery = query.trim().toLowerCase()
  const filtered = allExamples.filter(
    (example) =>
      (category === '全部' || example.category === category) &&
      `${example.name} ${example.description} ${example.file}`
        .toLowerCase()
        .includes(normalizedQuery)
  )

  const groups = categories
    .map((name) => ({ name, examples: filtered.filter((example) => example.category === name) }))
    .filter((group) => group.examples.length > 0)

  return (
    <ComponentGalleryCanvas
      resetKey={`${normalizedQuery}:${category}`}
      toolbar={
        <>
          {heading}
          <div role="group" aria-label="界面风格" className="flex flex-wrap items-center gap-1">
            {(
              [
                { value: 'modern', label: '现代' },
                { value: 'future-retro', label: '未来复古' },
                { value: 'millennium', label: '千禧' },
                { value: 'orchis', label: '麦之诗' },
              ] as const
            ).map((option) => (
              <Button
                key={option.value}
                size="sm"
                variant={themeConfig.dashboardStyle === option.value ? 'default' : 'outline'}
                aria-pressed={themeConfig.dashboardStyle === option.value}
                onClick={() => updateThemeConfig({ dashboardStyle: option.value })}
              >
                {option.label}
              </Button>
            ))}
          </div>
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="搜索公共组件"
            placeholder="搜索组件…"
            controlSize="sm"
            className="w-40 shrink-0"
          />
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger
              className="h-[var(--control-height-sm)] w-28 shrink-0"
              aria-label="组件分类"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {['全部', ...categories].map((value) => (
                <SelectItem key={value} value={value}>
                  {value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <SwitchField
            label="显示信息"
            controlSize="sm"
            checked={showInfo}
            onCheckedChange={setShowInfo}
          />
          <span
            className="text-muted-foreground text-xs tabular-nums"
            role="status"
            aria-label="组件数量"
          >
            {filtered.length}/{allExamples.length}
          </span>
          {filtered.length === 0 && (
            <>
              <span className="text-muted-foreground text-xs">没有找到匹配的组件</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setQuery('')
                  setCategory('全部')
                }}
              >
                清除筛选
              </Button>
            </>
          )}
        </>
      }
    >
      {groups.map((group) => (
        <section key={group.name} aria-label={`${group.name}组件`} className="w-max">
          <h2 className="mb-4 flex items-baseline gap-2 border-b pb-2 text-base font-semibold">
            {group.name}
            <span className="text-muted-foreground text-xs font-normal tabular-nums">
              {group.examples.length}
            </span>
          </h2>
          <div
            className="gap-6"
            style={{
              columnCount: Math.min(4, group.examples.length),
              width: Math.min(4, group.examples.length) * 444 - 24,
            }}
          >
            {group.examples.map((example) => (
              <section
                key={example.name}
                data-gallery-item
                aria-label={example.name}
                className="mb-4 inline-block w-full break-inside-avoid align-top"
              >
                {showInfo && (
                  <header className="mb-3 space-y-1 border-b pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold break-words">{example.name}</h3>
                      <span className="text-muted-foreground shrink-0 text-xs">
                        {example.category}
                      </span>
                    </div>
                    <p className="text-muted-foreground text-sm">{example.description}</p>
                    <code className="text-muted-foreground text-xs break-all">
                      @/components/ui/{example.file}
                    </code>
                  </header>
                )}
                <div>{example.preview}</div>
              </section>
            ))}
          </div>
        </section>
      ))}
    </ComponentGalleryCanvas>
  )
}
