import { useState } from 'react'
import {
  Dialog,
  DialogBody,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import { Select, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { FormRow, FormSection } from '@/components/ui/form-section'
import {
  WorkbenchButton as Button,
  WorkbenchInput as Input,
  WorkbenchTabsList as TabsList,
  WorkbenchTabsTrigger as TabsTrigger,
  WorkbenchSelectTrigger as SelectTrigger,
  WorkbenchSelectContent as SelectContent,
  WorkbenchSelectItem as SelectItem,
} from '@/components/orchis/workbench/WorkbenchControls'
import {
  WorkbenchDialogContent as DialogContent,
  WorkbenchDialogHeader as DialogHeader,
  WorkbenchDialogFooter as DialogFooter,
} from '@/components/orchis/workbench/WorkbenchDialog'
import { WorkbenchSlider as Slider } from '@/components/orchis/workbench/WorkbenchSettings'
import type { WorkbenchExample } from './types'

function NativeGameForm({ disabled = false }: { disabled?: boolean }) {
  const [open, setOpen] = useState(true)
  const [name, setName] = useState('麦麦')
  const [level, setLevel] = useState('standard')
  const [motion, setMotion] = useState(true)
  const [volume, setVolume] = useState([40])
  const [saved, setSaved] = useState('')
  const [invalid, setInvalid] = useState(false)
  return (
    <div className="mzs-workbench space-y-4">
      <Button onClick={() => setOpen(true)}>打开设置表单</Button>
      <p role="status">{saved || '示例操作仅作用于当前预览。'}</p>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="[--dialog-width:52rem]">
          <DialogHeader>
            <DialogTitle>界面设置</DialogTitle>
            <DialogDescription>
              原版材质与 WebUI 共用控件组合。
            </DialogDescription>
          </DialogHeader>
          <DialogBody className="px-4 py-4 sm:px-6">
            <Tabs defaultValue="general" className="space-y-4">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="general">通用</TabsTrigger>
                <TabsTrigger value="visual">画面</TabsTrigger>
                <TabsTrigger value="advanced">其他</TabsTrigger>
              </TabsList>
              <TabsContent value="general" className="space-y-5">
                <FormSection title="基础设置">
                  <FormRow
                    label="显示名称"
                    htmlFor="native-name"
                    error={invalid ? '请输入名称' : undefined}
                  >
                    <Input
                      id="native-name"
                      value={name}
                      disabled={disabled}
                      aria-invalid={invalid}
                      onChange={(e) => {
                        setName(e.target.value)
                        setInvalid(false)
                      }}
                    />
                  </FormRow>
                  <FormRow label="画面质量" htmlFor="native-quality">
                    <Select
                      value={level}
                      onValueChange={setLevel}
                      disabled={disabled}
                    >
                      <SelectTrigger id="native-quality">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">节能</SelectItem>
                        <SelectItem value="standard">标准</SelectItem>
                        <SelectItem value="high">高品质</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormRow>
                  <FormRow label="界面动画" htmlFor="native-motion">
                    <Checkbox
                      id="native-motion"
                      checked={motion}
                      disabled={disabled}
                      onCheckedChange={(v) => setMotion(v === true)}
                    />
                  </FormRow>
                </FormSection>
                <FormSection title="声音">
                  <FormRow label="音效音量" htmlFor="native-volume">
                    <div className="flex min-h-8 items-center gap-4">
                      <Slider
                        id="native-volume"
                        aria-label="音效音量"
                        value={volume}
                        onValueChange={setVolume}
                        disabled={disabled}
                        max={100}
                        step={10}
                      />
                      <output className="w-8 shrink-0 text-right">
                        {volume[0]}
                      </output>
                    </div>
                  </FormRow>
                  <FormRow label="更多选项">
                    <div className="flex flex-wrap gap-3">
                      <Button variant="outline" disabled={disabled}>
                        查看详情
                      </Button>
                      <Button variant="secondary" disabled>
                        暂不可用
                      </Button>
                    </div>
                  </FormRow>
                </FormSection>
              </TabsContent>
              <TabsContent value="visual">
                <FormSection title="画面设置">
                  <FormRow label="预览亮度">
                    <Slider
                      aria-label="预览亮度"
                      disabled={disabled}
                      defaultValue={[70]}
                      max={100}
                    />
                  </FormRow>
                  <FormRow label="动态背景">
                    <Checkbox
                      aria-label="动态背景"
                      disabled={disabled}
                      defaultChecked
                    />
                  </FormRow>
                </FormSection>
              </TabsContent>
              <TabsContent value="advanced">
                <FormSection title="管理">
                  <FormRow label="恢复设置">
                    <Button
                      variant="destructive"
                      disabled={disabled}
                      onClick={() => {
                        setName('麦麦')
                        setVolume([40])
                        setLevel('standard')
                        setMotion(true)
                        setInvalid(false)
                      }}
                    >
                      恢复示例默认值
                    </Button>
                  </FormRow>
                </FormSection>
              </TabsContent>
            </Tabs>
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              取消
            </Button>
            <Button
              disabled={disabled}
              data-dialog-action="confirm"
              onClick={() => {
                if (!name.trim()) {
                  setInvalid(true)
                  return
                }
                setSaved(`已保存预览：${name}，音量 ${volume[0]}`)
                setOpen(false)
              }}
            >
              决定
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export const nativeGameFormExample: WorkbenchExample = {
  id: 'native-game-form',
  name: '原版游戏表单与交互',
  category: '业务页面',
  source: 'components/orchis/workbench/WorkbenchControls.tsx',
  styles: ['styles/orchis-controls.css', 'styles/orchis-components.css'],
  pages: ['/settings', '/config/model', '/config/bot'],
  description:
    '实际公共控件组成的可操作表单，检查原版按钮材质、悬停、页签、下拉、滑块和弹窗。',
  states: [
    { id: 'default', label: '可交互表单', render: () => <NativeGameForm /> },
    {
      id: 'disabled',
      label: '禁用状态',
      render: () => <NativeGameForm disabled />,
    },
  ],
}
