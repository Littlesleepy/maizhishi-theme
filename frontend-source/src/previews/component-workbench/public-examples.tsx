import { useId, useState } from 'react'
import { ArrowLeft, LoaderCircle, Plus, Trash2 } from 'lucide-react'
import { publicComponentExamples } from '@/routes/settings/component-gallery-examples'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch, SwitchField } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'

import type { WorkbenchExample } from './types'

function ActionStates() {
  const [selected, setSelected] = useState(false)
  return (
    <div className="flex flex-wrap gap-3">
      <Button aria-pressed={selected} variant="outline" onClick={() => setSelected(!selected)}>
        {selected ? '已选中' : '点此选中'}
      </Button>
      <Button disabled>已禁用</Button>
      <Button aria-busy="true" disabled><LoaderCircle className="animate-spin" />正在保存</Button>
      <Button variant="destructive" size="icon-sm" aria-label="删除"><Trash2 /></Button>
      <Button variant="ghost" size="icon-xs" aria-label="返回"><ArrowLeft /></Button>
    </div>
  )
}

function InputStates() {
  const id = useId()
  const [value, setValue] = useState('已填写的内容')
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Input aria-label="已填写" value={value} onChange={event => setValue(event.target.value)} />
      <Input aria-label="数字" type="number" defaultValue={12} />
      <Input aria-label="只读" value="只读内容" readOnly />
      <Input aria-label="文件选择" type="file" />
      <div>
        <Input aria-label="错误输入" aria-invalid="true" aria-describedby={id} defaultValue="无效内容" />
        <p id={id} className="mt-1 text-sm text-destructive">请输入有效内容。</p>
      </div>
      <Input aria-label="长文本" defaultValue="比较长的模型名称与版本信息 · 示例配置" />
    </div>
  )
}

function SelectStates() {
  return (
    <div className="grid gap-3">
      <Select defaultOpen defaultValue="all">
        <SelectTrigger aria-label="筛选状态"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">全部</SelectItem>
          <SelectItem value="usable">可用</SelectItem>
          <SelectItem value="unavailable" disabled>不可用</SelectItem>
          <SelectItem value="long">这是一个用于检查换行与截断的较长选项名称</SelectItem>
        </SelectContent>
      </Select>
      <Select disabled>
        <SelectTrigger aria-label="禁用的选择框"><SelectValue placeholder="禁用状态" /></SelectTrigger>
      </Select>
    </div>
  )
}

function DialogState({ side }: { side: 'center' | 'right' }) {
  return (
    <Dialog defaultOpen>
      <DialogTrigger asChild><Button variant="outline">打开面板</Button></DialogTrigger>
      <DialogContent side={side}>
        <DialogHeader>
          <DialogTitle>{side === 'right' ? '编辑配置' : '操作说明'}</DialogTitle>
          <DialogDescription>可以修改示例内容，按 Esc 关闭面板。</DialogDescription>
        </DialogHeader>
        <Input aria-label="名称" defaultValue="示例配置" />
      </DialogContent>
    </Dialog>
  )
}

const extraStates: Record<string, WorkbenchExample['states']> = {
  button: [
    {
      id: 'sizes', label: '尺寸与图标',
      render: () => (
        <div className="flex flex-wrap items-center gap-3">
          <Button size="xs">极小</Button><Button size="sm">小号</Button>
          <Button><Plus />默认</Button><Button size="lg">大号</Button>
          <Button size="icon" variant="outline" aria-label="添加"><Plus /></Button>
        </div>
      ),
    },
    { id: 'interaction', label: '选中、禁用与加载', render: () => <ActionStates /> },
  ],
  input: [
    { id: 'validation', label: '填写、只读与错误', render: () => <InputStates /> },
    {
      id: 'sizes', label: '输入框尺寸',
      render: () => <div className="grid gap-3">
        {(['xs', 'sm', 'default', 'lg'] as const).map(size =>
          <Input key={size} controlSize={size} aria-label={size} placeholder={size} />
        )}
      </div>,
    },
  ],
  textarea: [{
    id: 'content', label: '长内容与只读',
    render: () => <div className="grid gap-3">
      <Textarea aria-label="长段落" defaultValue={'第一行：配置说明\n第二行：这里可以编辑示例数据。'} rows={4} />
      <Textarea aria-label="只读多行输入" readOnly value="只读文本" />
      <Textarea aria-label="禁用多行输入" disabled placeholder="禁用文本框" />
    </div>,
  }],
  switch: [{
    id: 'states', label: '开关状态与尺寸',
    render: () => <div className="flex flex-wrap items-center gap-4">
      <Switch aria-label="关闭" />
      <Switch aria-label="打开" size="lg" defaultChecked />
      <Switch aria-label="禁用" disabled />
      <SwitchField label="禁用且开启" defaultChecked disabled />
      <SwitchField label="工具栏小号" controlSize="sm" />
    </div>,
  }],
  checkbox: [{
    id: 'states', label: '选中、部分选中与禁用',
    render: () => <div className="flex flex-wrap gap-4">
      <label className="flex items-center gap-2"><Checkbox defaultChecked /> 已选中</label>
      <label className="flex items-center gap-2"><Checkbox defaultChecked="indeterminate" /> 部分选中</label>
      <label className="flex items-center gap-2"><Checkbox disabled defaultChecked /> 禁用</label>
    </div>,
  }],
  'radio-group': [{
    id: 'states', label: '切换与禁用',
    render: () => <RadioGroup defaultValue="light" aria-label="主题配色">
      <label className="flex items-center gap-2"><RadioGroupItem value="light" /> 青瓷银金</label>
      <label className="flex items-center gap-2"><RadioGroupItem value="dark" /> 夜蓝淡金</label>
      <label className="flex items-center gap-2"><RadioGroupItem value="disabled" disabled /> 不可用</label>
    </RadioGroup>,
  }],
  card: [{
    id: 'variants', label: '主卡片与内嵌卡片',
    render: () => <Card className="max-w-xl">
      <CardHeader><CardTitle>机器人管理</CardTitle><CardDescription>查看并调整实例配置。</CardDescription></CardHeader>
      <CardContent><Card variant="flat" className="p-4">内嵌配置区域</Card></CardContent>
      <CardFooter><Button variant="outline">管理实例</Button></CardFooter>
    </Card>,
  }],
  tabs: [{
    id: 'states', label: '长标签与禁用',
    render: () => <Tabs defaultValue="general">
      <TabsList className="h-auto flex-wrap">
        <TabsTrigger value="general">通用</TabsTrigger>
        <TabsTrigger value="appearance">外观与界面配置</TabsTrigger>
        <TabsTrigger value="security" disabled>安全设置</TabsTrigger>
      </TabsList>
      <TabsContent value="general">通用设置</TabsContent>
      <TabsContent value="appearance">外观设置</TabsContent>
    </Tabs>,
  }],
  select: [{ id: 'open', label: '展开与禁用', render: () => <SelectStates /> }],
  dialog: [
    { id: 'center', label: '居中 / 移动底部', render: () => <DialogState side="center" /> },
    { id: 'drawer', label: '右侧抽屉', render: () => <DialogState side="right" /> },
  ],
}

export const publicExamples: WorkbenchExample[] = publicComponentExamples.map(example => ({
  id: example.file,
  name: example.name,
  category: example.category,
  source: `components/ui/${example.file}`,
  description: example.description,
  states: [
    { id: 'default', label: '基础示例', render: () => example.preview },
    ...extraStates[example.file] ?? [],
  ],
}))
