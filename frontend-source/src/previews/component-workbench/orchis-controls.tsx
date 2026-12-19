/* eslint-disable react-refresh/only-export-components -- The catalog exports its sample descriptions together. */
import { useState } from 'react'
import { Check, RefreshCw, Settings } from 'lucide-react'

import { OrchisGameIcon } from '@/components/orchis/OrchisGameIcon'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { FormSection, FormRow } from '@/components/ui/form-section'
import { AccordionItem, AccordionContent, AccordionTrigger } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { SegmentedControl } from '@/components/ui/management'
import { SelectTrigger, SelectContent, SelectItem } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DialogContent, DialogHeader, DialogFooter } from '@/components/ui/dialog'
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert'
import {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Board, BoardModule } from '@/components/ui/board'
import { DataPanel, PageFrame } from '@/components/ui/surface'
import { Slider } from '@/components/ui/slider'
import { Accordion } from '@/components/ui/accordion'
import {
  AlertDialog,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { BoardScreen } from '@/components/ui/board'
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Select, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent } from '@/components/ui/tabs'

import type { WorkbenchExample } from './types'

const workbenchCss = ['styles/orchis-controls.css', 'styles/orchis-components.css']
const settingsCss = [...workbenchCss, 'styles/orchis-workspace.css']
const buttonVariants = [
  ['default', '保存'],
  ['secondary', '应用'],
  ['outline', '取消'],
  ['destructive', '删除'],
  ['ghost', '重试'],
  ['link', '查看详情'],
] as const

function ActionButtons({ sizes = false }: { sizes?: boolean }) {
  return (
    <div className="mzs-workbench flex flex-wrap items-center gap-3">
      {sizes ? (
        <>
          {(
            [
              ['xs', '特小'],
              ['sm', '小号'],
              ['default', '默认'],
              ['lg', '大号'],
            ] as const
          ).map(([size, label]) => (
            <Button key={size} size={size}>
              {label}
            </Button>
          ))}
          <Button size="icon" aria-label="设置">
            <Settings />
          </Button>
          <Button size="icon-sm" aria-label="刷新">
            <RefreshCw />
          </Button>
          <Button size="icon-xs" aria-label="完成">
            <Check />
          </Button>
        </>
      ) : (
        <>
          {buttonVariants.map(([variant, label]) => (
            <Button key={variant} variant={variant}>
              {label}
            </Button>
          ))}
          <Button variant="outline" disabled>
            不可用
          </Button>
          <Button aria-pressed="true" variant="outline">
            已选中
          </Button>
        </>
      )}
    </div>
  )
}

function SettingsControl({ invalid = false }: { invalid?: boolean }) {
  const [value, setValue] = useState('24')
  return (
    <div className="mzs-workbench space-y-5">
      <FormRow label="显示名称" htmlFor="orchis-preview-input">
        <Input
          id="orchis-preview-input"
          aria-invalid={invalid}
          defaultValue={invalid ? '' : '麦麦'}
          placeholder="请输入显示名称"
        />
      </FormRow>
      <FormRow label="界面语言" htmlFor="orchis-preview-language">
        <Select defaultValue="zh">
          <SelectTrigger id="orchis-preview-language">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="zh">简体中文</SelectItem>
            <SelectItem value="ja">日本語</SelectItem>
            <SelectItem value="en">English</SelectItem>
            <SelectItem disabled value="other">
              暂不可用
            </SelectItem>
          </SelectContent>
        </Select>
      </FormRow>
      <FormRow label="运行通知" htmlFor="orchis-preview-switch">
        <Switch id="orchis-preview-switch" defaultChecked disabled={invalid} />
      </FormRow>
      <SegmentedControl
        aria-label="统计范围"
        value={value}
        onValueChange={setValue}
        options={[
          { value: '24', label: '24 小时' },
          { value: '168', label: '7 天' },
          { value: '720', label: '30 天', disabled: true },
        ]}
      />
    </div>
  )
}

function SettingsSurfaces({ dense = false }: { dense?: boolean }) {
  return (
    <div className="mzs-workbench">
      <PageFrame className="space-y-4 p-4">
        <h2>外观设置</h2>
        <FormSection title="界面样式">
          <div className="space-y-4">
            <DataPanel inset>
              <div className="space-y-3">
                <div>背景纹理强度</div>
                <Slider aria-label="背景纹理强度" defaultValue={[40]} max={100} variant="value" />
              </div>
            </DataPanel>
            <DataPanel inset className={dense ? 'text-amber-600' : undefined}>
              <div className="flex flex-wrap gap-2">
                <Badge variant="default">默认</Badge>
                <Badge variant="secondary">可选</Badge>
                <Badge variant="outline">待确认</Badge>
                <Badge variant="success">已连接</Badge>
                <Badge variant="destructive">连接失败</Badge>
              </div>
            </DataPanel>
          </div>
        </FormSection>
        <Board>
          <BoardModule title="统计面板" code="STATUS" span={12}>
            <BoardScreen>
              <div className="p-3">已处理 73 条消息</div>
            </BoardScreen>
          </BoardModule>
        </Board>
      </PageFrame>
    </div>
  )
}

function WorkbenchSectionCard() {
  return (
    <div className="mzs-workbench">
      <Card>
        <CardHeader>
          <CardTitle>消息设置</CardTitle>
          <CardDescription>管理状态变更后的提醒。</CardDescription>
        </CardHeader>
        <CardContent>
          <FormRow label="显示通知" htmlFor="orchis-preview-notifications">
            <Switch id="orchis-preview-notifications" defaultChecked />
          </FormRow>
        </CardContent>
        <CardFooter>
          <Button>保存</Button>
        </CardFooter>
      </Card>
    </div>
  )
}

function WorkbenchNavigation({ expanded = false }: { expanded?: boolean }) {
  return (
    <div className="mzs-workbench space-y-4">
      <Tabs defaultValue="general">
        <TabsList aria-label="设置选项卡">
          <TabsTrigger value="general">
            <OrchisGameIcon name="/settings" /> 通用
          </TabsTrigger>
          <TabsTrigger value="appearance">
            <OrchisGameIcon name="settings:appearance" /> 外观
          </TabsTrigger>
          <TabsTrigger value="system" disabled>
            高级
          </TabsTrigger>
        </TabsList>
        <TabsContent value="general">界面语言：简体中文</TabsContent>
        <TabsContent value="appearance">显示模式：跟随系统</TabsContent>
      </Tabs>
      <Accordion type="single" collapsible defaultValue={expanded ? 'visual' : undefined}>
        <AccordionItem value="visual">
          <AccordionTrigger>视觉效果</AccordionTrigger>
          <AccordionContent>
            <div className="p-3">调整页面粒子效果与过渡动画。</div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  )
}

function WorkbenchDialogPreview({ side }: { side: 'center' | 'right' }) {
  return (
    <div className="mzs-workbench">
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline">打开编辑面板</Button>
        </DialogTrigger>
        <DialogContent side={side}>
          <DialogHeader>
            <DialogTitle>编辑模型</DialogTitle>
            <DialogDescription>查看边框、遮罩及关闭操作。</DialogDescription>
          </DialogHeader>
          <div className="p-4">
            <Input aria-label="模型名称" defaultValue="MaiBot Chat" />
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">取消</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button>保存</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function WorkbenchFeedbackPreview({ confirmation = false }: { confirmation?: boolean }) {
  const [removed, setRemoved] = useState(false)
  return (
    <div className="mzs-workbench space-y-4">
      {confirmation ? (
        <>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" disabled={removed}>
                删除条目
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>删除此条目？</AlertDialogTitle>
                <AlertDialogDescription>该操作将移除当前条目。</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>取消</AlertDialogCancel>
                <AlertDialogAction variant="destructive" onClick={() => setRemoved(true)}>
                  删除
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          {removed && <p role="status">条目已删除</p>}
        </>
      ) : (
        <>
          <Alert>
            <AlertTitle>设置保存成功</AlertTitle>
            <AlertDescription>更改已在当前预览中生效。</AlertDescription>
          </Alert>
          <Alert variant="destructive">
            <AlertTitle>连接失败</AlertTitle>
            <AlertDescription>请检查连接地址和端口。</AlertDescription>
          </Alert>
        </>
      )}
    </div>
  )
}

export const orchisControlExamples: WorkbenchExample[] = [
  {
    id: 'orchis-workbench-button',
    name: '麦之诗工作台按钮',
    category: '按钮与操作',
    source: 'components/ui/button.tsx',
    styles: workbenchCss,
    pages: ['/settings', '/plugins', '/config/model'],
    description: '在设置、插件市场和模型管理中使用的描边按钮及尺寸。',
    states: [
      { id: 'variants', label: '样式和状态', render: () => <ActionButtons /> },
      { id: 'sizes', label: '文字和图标尺寸', render: () => <ActionButtons sizes /> },
    ],
  },
  {
    id: 'orchis-workbench-controls',
    name: '麦之诗设置控件',
    category: '输入与选择',
    source: 'components/ui/input.tsx',
    styles: workbenchCss,
    pages: ['/settings', '/config/model'],
    description: '带标签的输入框、菜单、开关和分段控件，支持键盘操作。',
    states: [
      { id: 'default', label: '默认', render: () => <SettingsControl /> },
      { id: 'unavailable', label: '输入错误和禁用', render: () => <SettingsControl invalid /> },
    ],
  },
  {
    id: 'orchis-workbench-card',
    name: '麦之诗工作台卡片',
    category: '面板与容器',
    source: 'components/ui/card.tsx',
    styles: workbenchCss,
    pages: ['/settings', '/plugins'],
    description: '组合卡片标题、说明、内容、开关和底部操作。',
    states: [{ id: 'default', label: '带底部操作', render: () => <WorkbenchSectionCard /> }],
  },
  {
    id: 'orchis-workbench-surfaces',
    name: '麦之诗设置面板',
    category: '面板与容器',
    source: 'components/ui/surface.tsx',
    styles: settingsCss,
    pages: ['/settings', '/config/bot'],
    description: '页面外框、工具台区块、读数面板、状态标签、滑块及十二列模块。',
    states: [
      { id: 'default', label: '默认面板', render: () => <SettingsSurfaces /> },
      { id: 'warning', label: '警告面板', render: () => <SettingsSurfaces dense /> },
    ],
  },
  {
    id: 'orchis-workbench-navigation',
    name: '麦之诗设置标签与折叠',
    category: '导航与布局',
    source: 'components/ui/accordion.tsx',
    styles: workbenchCss,
    pages: ['/settings'],
    description: '设置标签页以及折叠区。切换标签或展开检查边框和提示箭头。',
    states: [
      { id: 'collapsed', label: '折叠', render: () => <WorkbenchNavigation /> },
      { id: 'expanded', label: '展开', render: () => <WorkbenchNavigation expanded /> },
    ],
  },
  {
    id: 'orchis-workbench-dialog',
    name: '麦之诗对话框与抽屉',
    category: '提示与反馈',
    source: 'components/ui/dialog.tsx',
    styles: workbenchCss,
    pages: ['/config/model'],
    description: '材质与边框复用实际管理页，窄屏下可查看底部弹层。',
    states: [
      { id: 'center', label: '居中对话框', render: () => <WorkbenchDialogPreview side="center" /> },
      { id: 'right', label: '右侧抽屉', render: () => <WorkbenchDialogPreview side="right" /> },
    ],
  },
  {
    id: 'orchis-workbench-feedback',
    name: '麦之诗提示与确认框',
    category: '提示与反馈',
    source: 'components/ui/alert-dialog.tsx',
    styles: settingsCss,
    pages: ['/settings', '/config/model'],
    description: '检查成功、错误以及危险操作确认的色彩和交互。',
    states: [
      { id: 'inline', label: '提示面板', render: () => <WorkbenchFeedbackPreview /> },
      {
        id: 'confirmation',
        label: '危险操作确认',
        render: () => <WorkbenchFeedbackPreview confirmation />,
      },
    ],
  },
]
