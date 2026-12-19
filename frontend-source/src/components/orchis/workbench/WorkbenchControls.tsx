import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type ElementRef,
} from 'react'
import { Slot } from '@radix-ui/react-slot'
import * as TabsPrimitive from '@radix-ui/react-tabs'
import * as SelectPrimitive from '@radix-ui/react-select'
import * as RadioPrimitive from '@radix-ui/react-radio-group'
import * as SwitchPrimitive from '@radix-ui/react-switch'
import { Check, ChevronDown, ChevronUp } from 'lucide-react'
import {
  Button as OriginalButton,
  type ButtonProps,
} from '@/components/ui/button'
import { Input as OriginalInput } from '@/components/ui/input'
import {
  TabsList as OriginalTabsList,
  TabsTrigger as OriginalTabsTrigger,
} from '@/components/ui/tabs'
import * as OriginalSelect from '@/components/ui/select'
import { SegmentedControl as OriginalSegmentedControl } from '@/components/ui/management'
import { Switch as OriginalSwitch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import { useWorkbench } from './Workbench'

export function WorkbenchSegmentedControl(
  props: ComponentPropsWithoutRef<typeof OriginalSegmentedControl>,
) {
  const enabled = useWorkbench()
  if (!enabled) return <OriginalSegmentedControl {...props} />
  const {
    value,
    onValueChange,
    options,
    disabled,
    className,
    size = 'sm',
    'aria-label': label,
  } = props
  return (
    <RadioPrimitive.Root
      className={cn('mzs-segments', className)}
      value={value ?? ''}
      onValueChange={onValueChange}
      disabled={disabled}
      aria-label={label}
      orientation="horizontal"
    >
      {options.map((option) => (
        <RadioPrimitive.Item
          key={option.value}
          value={option.value}
          disabled={disabled || option.disabled}
          asChild
        >
          <WorkbenchButton
            variant="outline"
            size={size}
            aria-pressed={option.value === value}
          >
            {option.label}
          </WorkbenchButton>
        </RadioPrimitive.Item>
      ))}
    </RadioPrimitive.Root>
  )
}
export const WorkbenchSwitch = forwardRef<
  ElementRef<typeof SwitchPrimitive.Root>,
  ComponentPropsWithoutRef<typeof OriginalSwitch>
>(function WorkbenchSwitch({ className, size, ...props }, ref) {
  return useWorkbench() ? (
    <SwitchPrimitive.Root
      {...props}
      ref={ref}
      className={cn('mzs-switch', className)}
      data-size={size}
    >
      <SwitchPrimitive.Thumb className="mzs-switch-thumb" />
    </SwitchPrimitive.Root>
  ) : (
    <OriginalSwitch {...props} ref={ref} size={size} className={className} />
  )
})

export const WorkbenchButton = forwardRef<HTMLButtonElement, ButtonProps>(
  function WorkbenchButton(
    { className, variant = 'default', size = 'default', asChild, ...props },
    ref,
  ) {
    const enabled = useWorkbench()
    if (!enabled)
      return (
        <OriginalButton
          {...props}
          ref={ref}
          className={className}
          variant={variant}
          size={size}
          asChild={asChild}
        />
      )
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        type={asChild ? undefined : 'button'}
        {...props}
        ref={ref}
        className={cn('mzs-button', className)}
        data-variant={variant}
        data-size={size}
      />
    )
  },
)

export const WorkbenchInput = forwardRef<
  HTMLInputElement,
  ComponentPropsWithoutRef<typeof OriginalInput>
>(function WorkbenchInput({ className, ...props }, ref) {
  return useWorkbench() ? (
    <input {...props} ref={ref} className={cn('mzs-input', className)} />
  ) : (
    <OriginalInput {...props} ref={ref} className={className} />
  )
})

export const WorkbenchTabsList = forwardRef<
  ElementRef<typeof TabsPrimitive.List>,
  ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(function WorkbenchTabsList({ className, ...props }, ref) {
  return useWorkbench() ? (
    <TabsPrimitive.List
      {...props}
      ref={ref}
      className={cn('mzs-tabs', className)}
    />
  ) : (
    <OriginalTabsList {...props} ref={ref} className={className} />
  )
})
export const WorkbenchTabsTrigger = forwardRef<
  ElementRef<typeof TabsPrimitive.Trigger>,
  ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(function WorkbenchTabsTrigger({ className, ...props }, ref) {
  return useWorkbench() ? (
    <TabsPrimitive.Trigger
      {...props}
      ref={ref}
      className={cn('mzs-tab', className)}
    />
  ) : (
    <OriginalTabsTrigger {...props} ref={ref} className={className} />
  )
})

export const WorkbenchSelectTrigger = forwardRef<
  ElementRef<typeof SelectPrimitive.Trigger>,
  ComponentPropsWithoutRef<typeof OriginalSelect.SelectTrigger>
>(function WorkbenchSelectTrigger(
  { className, children, controlSize, ...props },
  ref,
) {
  if (!useWorkbench())
    return (
      <OriginalSelect.SelectTrigger
        {...props}
        ref={ref}
        className={className}
        controlSize={controlSize}
      >
        {children}
      </OriginalSelect.SelectTrigger>
    )
  return (
    <SelectPrimitive.Trigger
      {...props}
      ref={ref}
      className={cn('mzs-select-trigger', className)}
      data-size={controlSize}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDown aria-hidden="true" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
})

export const WorkbenchSelectContent = forwardRef<
  ElementRef<typeof SelectPrimitive.Content>,
  ComponentPropsWithoutRef<typeof OriginalSelect.SelectContent>
>(function WorkbenchSelectContent(
  { children, className, position = 'popper', onWheel, onTouchMove, ...props },
  ref,
) {
  if (!useWorkbench())
    return (
      <OriginalSelect.SelectContent
        {...props}
        ref={ref}
        className={className}
        position={position}
        onWheel={onWheel}
        onTouchMove={onTouchMove}
      >
        {children}
      </OriginalSelect.SelectContent>
    )
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        {...props}
        ref={ref}
        position={position}
        className={cn('mzs-workbench mzs-select-menu', className)}
        onWheel={(event) => {
          onWheel?.(event)
          event.stopPropagation()
        }}
        onTouchMove={(event) => {
          onTouchMove?.(event)
          event.stopPropagation()
        }}
      >
        <SelectPrimitive.ScrollUpButton className="mzs-select-scroll">
          <ChevronUp />
        </SelectPrimitive.ScrollUpButton>
        <SelectPrimitive.Viewport className="mzs-select-viewport">
          {children}
        </SelectPrimitive.Viewport>
        <SelectPrimitive.ScrollDownButton className="mzs-select-scroll">
          <ChevronDown />
        </SelectPrimitive.ScrollDownButton>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
})
export const WorkbenchSelectItem = forwardRef<
  ElementRef<typeof SelectPrimitive.Item>,
  ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(function WorkbenchSelectItem({ className, children, ...props }, ref) {
  if (!useWorkbench())
    return (
      <OriginalSelect.SelectItem {...props} ref={ref} className={className}>
        {children}
      </OriginalSelect.SelectItem>
    )
  return (
    <SelectPrimitive.Item
      {...props}
      ref={ref}
      className={cn('mzs-select-item', className)}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator>
        <Check />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
})
