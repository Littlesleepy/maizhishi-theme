/* eslint-disable react-refresh/only-export-components -- The catalog exports its sample descriptions together. */
import { useState } from 'react'
import { Check, RefreshCw, Settings } from 'lucide-react'

import { OrchisGameIcon } from '@/components/orchis/OrchisGameIcon'
import {
  WorkbenchCard, WorkbenchCardContent, WorkbenchCardDescription, WorkbenchCardFooter,
  WorkbenchCardHeader, WorkbenchCardTitle, WorkbenchField, WorkbenchHeading, WorkbenchSection,
} from '@/components/orchis/workbench/Workbench'
import {
  WorkbenchAccordionContent, WorkbenchAccordionItem, WorkbenchAccordionTrigger,
} from '@/components/orchis/workbench/WorkbenchAccordion'
import {
  WorkbenchButton, WorkbenchInput, WorkbenchSegmentedControl, WorkbenchSelectContent,
  WorkbenchSelectItem, WorkbenchSelectTrigger, WorkbenchSwitch, WorkbenchTabsList,
  WorkbenchTabsTrigger,
} from '@/components/orchis/workbench/WorkbenchControls'
import {
  WorkbenchDialogContent, WorkbenchDialogFooter, WorkbenchDialogHeader,
} from '@/components/orchis/workbench/WorkbenchDialog'
import {
  WorkbenchAlert, WorkbenchAlertDescription, WorkbenchAlertDialogAction,
  WorkbenchAlertDialogCancel, WorkbenchAlertDialogContent, WorkbenchAlertDialogFooter,
  WorkbenchAlertDialogHeader, WorkbenchAlertTitle,
} from '@/components/orchis/workbench/WorkbenchFeedback'
import {
  WorkbenchBadge, WorkbenchBoard, WorkbenchBoardModule, WorkbenchDataPanel, WorkbenchInset,
  WorkbenchPageFrame, WorkbenchSlider,
} from '@/components/orchis/workbench/WorkbenchSettings'
import { Accordion } from '@/components/ui/accordion'
import {
  AlertDialog, AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { BoardScreen } from '@/components/ui/board'
import { Dialog, DialogClose, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent } from '@/components/ui/tabs'

import type { WorkbenchExample } from './types'

const workbench = 'components/orchis/workbench'
const workbenchCss = [`${workbench}/workbench.css`]
const settingsCss = [...workbenchCss, `${workbench}/settings.css`]
const buttonVariants = [
  ['default', '保存'], ['secondary', '应用'], ['outline', '取消'],
  ['destructive', '删除'], ['ghost', '重试'], ['link', '查看详情'],
] as const

function ActionButtons({ sizes = false }: { sizes?: boolean }) {
  return (
    <div className="mzs-workbench flex flex-wrap items-center gap-3">
      {sizes ? (
        <>
          {([['xs', '特小'], ['sm', '小号'], ['default', '默认'], ['lg', '大号']] as const)
            .map(([size, label]) => <WorkbenchButton key={size} size={size}>{label}</WorkbenchButton>)}
          <WorkbenchButton size="icon" aria-label="设置"><Settings /></WorkbenchButton>
          <WorkbenchButton size="icon-sm" aria-label="刷新"><RefreshCw /></WorkbenchButton>
          <WorkbenchButton size="icon-xs" aria-label="完成"><Check /></WorkbenchButton>
        </>
      ) : (
        <>
          {buttonVariants.map(([variant, label]) =>
            <WorkbenchButton key={variant} variant={variant}>{label}</WorkbenchButton>)}
          <WorkbenchButton variant="outline" disabled>不可用</WorkbenchButton>
          <WorkbenchButton aria-pressed="true" variant="outline">已选中</WorkbenchButton>
        </>
      )}
    </div>
  )
}

function SettingsControl({ invalid = false }: { invalid?: boolean }) {
  const [value, setValue] = useState('24')
  return (
    <div className="mzs-workbench space-y-5">
      <WorkbenchField label="显示名称" htmlFor="orchis-preview-input">
        <WorkbenchInput
          id="orchis-preview-input"
          aria-invalid={invalid}
          defaultValue={invalid ? '' : '麦麦'}
          placeholder="请输入显示名称"
        />
      </WorkbenchField>
      <WorkbenchField label="界面语言" htmlFor="orchis-preview-language">
        <Select defaultValue="zh">
          <WorkbenchSelectTrigger id="orchis-preview-language"><SelectValue /></WorkbenchSelectTrigger>
          <WorkbenchSelectContent>
            <WorkbenchSelectItem value="zh">简体中文</WorkbenchSelectItem>
            <WorkbenchSelectItem value="ja">日本語</WorkbenchSelectItem>
            <WorkbenchSelectItem value="en">English</WorkbenchSelectItem>
            <WorkbenchSelectItem disabled value="other">暂不可用</WorkbenchSelectItem>
          </WorkbenchSelectContent>
        </Select>
      </WorkbenchField>
      <WorkbenchField label="运行通知" htmlFor="orchis-preview-switch">
        <WorkbenchSwitch id="orchis-preview-switch" defaultChecked disabled={invalid} />
      </WorkbenchField>
      <WorkbenchSegmentedControl
        aria-label="统计范围"
        value={value}
        onValueChange={setValue}
        options={[{ value: '24', label: '24 小时' }, { value: '168', label: '7 天' }, { value: '720', label: '30 天', disabled: true }]}
      />
    </div>
  )
}

function SettingsSurfaces({ dense = false }: { dense?: boolean }) {
  return (
    <div className="mzs-workbench">
      <WorkbenchPageFrame className="space-y-4 p-4">
        <WorkbenchHeading title="外观设置" icon="settings:appearance" />
        <WorkbenchSection title="界面样式" description="调整主题在不同场景中的显示效果。">
          <div className="space-y-4">
            <WorkbenchDataPanel inset>
              <div className="space-y-3">
                <div>背景纹理强度</div>
                <WorkbenchSlider aria-label="背景纹理强度" defaultValue={[40]} max={100} variant="value" />
              </div>
            </WorkbenchDataPanel>
            <WorkbenchInset tone={dense ? 'warning' : 'default'}>
              <div className="flex flex-wrap gap-2">
                <WorkbenchBadge variant="default">默认</WorkbenchBadge>
                <WorkbenchBadge variant="secondary">可选</WorkbenchBadge>
                <WorkbenchBadge variant="outline">待确认</WorkbenchBadge>
                <WorkbenchBadge variant="success">已连接</WorkbenchBadge>
                <WorkbenchBadge variant="destructive">连接失败</WorkbenchBadge>
              </div>
            </WorkbenchInset>
          </div>
        </WorkbenchSection>
        <WorkbenchBoard>
          <WorkbenchBoardModule title="统计面板" code="STATUS" span={12}>
            <BoardScreen><div className="p-3">已处理 73 条消息</div></BoardScreen>
          </WorkbenchBoardModule>
        </WorkbenchBoard>
      </WorkbenchPageFrame>
    </div>
  )
}

function WorkbenchSectionCard() {
  return (
    <div className="mzs-workbench">
      <WorkbenchCard>
        <WorkbenchCardHeader>
          <WorkbenchCardTitle>消息设置</WorkbenchCardTitle>
          <WorkbenchCardDescription>管理状态变更后的提醒。</WorkbenchCardDescription>
        </WorkbenchCardHeader>
        <WorkbenchCardContent>
          <WorkbenchField label="显示通知" htmlFor="orchis-preview-notifications">
            <WorkbenchSwitch id="orchis-preview-notifications" defaultChecked />
          </WorkbenchField>
        </WorkbenchCardContent>
        <WorkbenchCardFooter><WorkbenchButton>保存</WorkbenchButton></WorkbenchCardFooter>
      </WorkbenchCard>
    </div>
  )
}

function WorkbenchNavigation({ expanded = false }: { expanded?: boolean }) {
  return (
    <div className="mzs-workbench space-y-4">
      <Tabs defaultValue="general">
        <WorkbenchTabsList aria-label="设置选项卡">
          <WorkbenchTabsTrigger value="general"><OrchisGameIcon name="/settings" /> 通用</WorkbenchTabsTrigger>
          <WorkbenchTabsTrigger value="appearance"><OrchisGameIcon name="settings:appearance" /> 外观</WorkbenchTabsTrigger>
          <WorkbenchTabsTrigger value="system" disabled>高级</WorkbenchTabsTrigger>
        </WorkbenchTabsList>
        <TabsContent value="general">界面语言：简体中文</TabsContent>
        <TabsContent value="appearance">显示模式：跟随系统</TabsContent>
      </Tabs>
      <Accordion type="single" collapsible defaultValue={expanded ? 'visual' : undefined}>
        <WorkbenchAccordionItem value="visual">
          <WorkbenchAccordionTrigger>视觉效果</WorkbenchAccordionTrigger>
          <WorkbenchAccordionContent><div className="p-3">调整页面粒子效果与过渡动画。</div></WorkbenchAccordionContent>
        </WorkbenchAccordionItem>
      </Accordion>
    </div>
  )
}

function WorkbenchDialogPreview({ side }: { side: 'center' | 'right' }) {
  return (
    <div className="mzs-workbench">
      <Dialog>
        <DialogTrigger asChild><WorkbenchButton variant="outline">打开编辑面板</WorkbenchButton></DialogTrigger>
        <WorkbenchDialogContent side={side}>
          <WorkbenchDialogHeader>
            <DialogTitle>编辑模型</DialogTitle>
            <DialogDescription>查看边框、遮罩及关闭操作。</DialogDescription>
          </WorkbenchDialogHeader>
          <div className="p-4">
            <WorkbenchInput aria-label="模型名称" defaultValue="MaiBot Chat" />
          </div>
          <WorkbenchDialogFooter>
            <DialogClose asChild><WorkbenchButton variant="outline">取消</WorkbenchButton></DialogClose>
            <DialogClose asChild><WorkbenchButton>保存</WorkbenchButton></DialogClose>
          </WorkbenchDialogFooter>
        </WorkbenchDialogContent>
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
              <WorkbenchButton variant="destructive" disabled={removed}>删除条目</WorkbenchButton>
            </AlertDialogTrigger>
            <WorkbenchAlertDialogContent>
              <WorkbenchAlertDialogHeader>
                <AlertDialogTitle>删除此条目？</AlertDialogTitle>
                <AlertDialogDescription>该操作将移除当前条目。</AlertDialogDescription>
              </WorkbenchAlertDialogHeader>
              <WorkbenchAlertDialogFooter>
                <WorkbenchAlertDialogCancel>取消</WorkbenchAlertDialogCancel>
                <WorkbenchAlertDialogAction variant="destructive" onClick={() => setRemoved(true)}>删除</WorkbenchAlertDialogAction>
              </WorkbenchAlertDialogFooter>
            </WorkbenchAlertDialogContent>
          </AlertDialog>
          {removed && <p role="status">条目已删除</p>}
        </>
      ) : (
        <>
          <WorkbenchAlert>
            <WorkbenchAlertTitle>设置保存成功</WorkbenchAlertTitle>
            <WorkbenchAlertDescription>更改已在当前预览中生效。</WorkbenchAlertDescription>
          </WorkbenchAlert>
          <WorkbenchAlert variant="destructive">
            <WorkbenchAlertTitle>连接失败</WorkbenchAlertTitle>
            <WorkbenchAlertDescription>请检查连接地址和端口。</WorkbenchAlertDescription>
          </WorkbenchAlert>
        </>
      )}
    </div>
  )
}

export const orchisControlExamples: WorkbenchExample[] = [
  {
    id: 'orchis-workbench-button', name: '麦之诗工作台按钮', category: '按钮与操作',
    source: `${workbench}/WorkbenchControls.tsx`, styles: workbenchCss,
    pages: ['/settings', '/plugins', '/config/model'],
    description: '在设置、插件市场和模型管理中使用的描边按钮及尺寸。',
    states: [
      { id: 'variants', label: '样式和状态', render: () => <ActionButtons /> },
      { id: 'sizes', label: '文字和图标尺寸', render: () => <ActionButtons sizes /> },
    ],
  },
  {
    id: 'orchis-workbench-controls', name: '麦之诗设置控件', category: '输入与选择',
    source: `${workbench}/WorkbenchControls.tsx`, styles: workbenchCss, pages: ['/settings', '/config/model'],
    description: '带标签的输入框、菜单、开关和分段控件，支持键盘操作。',
    states: [
      { id: 'default', label: '默认', render: () => <SettingsControl /> },
      { id: 'unavailable', label: '输入错误和禁用', render: () => <SettingsControl invalid /> },
    ],
  },
  {
    id: 'orchis-workbench-card', name: '麦之诗工作台卡片', category: '面板与容器',
    source: `${workbench}/Workbench.tsx`, styles: workbenchCss, pages: ['/settings', '/plugins'],
    description: '组合卡片标题、说明、内容、开关和底部操作。',
    states: [{ id: 'default', label: '带底部操作', render: () => <WorkbenchSectionCard /> }],
  },
  {
    id: 'orchis-workbench-surfaces', name: '麦之诗设置面板', category: '面板与容器',
    source: `${workbench}/WorkbenchSettings.tsx`, styles: settingsCss, pages: ['/settings', '/config/bot'],
    description: '页面外框、工具台区块、读数面板、状态标签、滑块及十二列模块。',
    states: [
      { id: 'default', label: '默认面板', render: () => <SettingsSurfaces /> },
      { id: 'warning', label: '警告面板', render: () => <SettingsSurfaces dense /> },
    ],
  },
  {
    id: 'orchis-workbench-navigation', name: '麦之诗设置标签与折叠', category: '导航与布局',
    source: `${workbench}/WorkbenchAccordion.tsx`, styles: workbenchCss, pages: ['/settings'],
    description: '设置标签页以及折叠区。切换标签或展开检查边框和提示箭头。',
    states: [
      { id: 'collapsed', label: '折叠', render: () => <WorkbenchNavigation /> },
      { id: 'expanded', label: '展开', render: () => <WorkbenchNavigation expanded /> },
    ],
  },
  {
    id: 'orchis-workbench-dialog', name: '麦之诗对话框与抽屉', category: '提示与反馈',
    source: `${workbench}/WorkbenchDialog.tsx`, styles: workbenchCss, pages: ['/config/model'],
    description: '材质与边框复用实际管理页，窄屏下可查看底部弹层。',
    states: [
      { id: 'center', label: '居中对话框', render: () => <WorkbenchDialogPreview side="center" /> },
      { id: 'right', label: '右侧抽屉', render: () => <WorkbenchDialogPreview side="right" /> },
    ],
  },
  {
    id: 'orchis-workbench-feedback', name: '麦之诗提示与确认框', category: '提示与反馈',
    source: `${workbench}/WorkbenchFeedback.tsx`, styles: settingsCss, pages: ['/settings', '/config/model'],
    description: '检查成功、错误以及危险操作确认的色彩和交互。',
    states: [
      { id: 'inline', label: '提示面板', render: () => <WorkbenchFeedbackPreview /> },
      { id: 'confirmation', label: '危险操作确认', render: () => <WorkbenchFeedbackPreview confirmation /> },
    ],
  },
]
