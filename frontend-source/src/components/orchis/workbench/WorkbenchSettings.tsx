import {
  forwardRef,
  useState,
  type ComponentPropsWithoutRef,
  type ElementRef,
  type HTMLAttributes,
} from 'react'
import { Slot } from '@radix-ui/react-slot'
import * as SliderPrimitive from '@radix-ui/react-slider'
import { Slider as OriginalSlider } from '@/components/ui/slider'
import { Badge as OriginalBadge } from '@/components/ui/badge'
import {
  DataPanel as OriginalDataPanel,
  PageFrame as OriginalPageFrame,
} from '@/components/ui/surface'
import {
  Board as OriginalBoard,
  BoardModule as OriginalBoardModule,
} from '@/components/ui/board'
import { cn } from '@/lib/utils'
import { useWorkbench } from './Workbench'
import './settings.css'

/** Keep the page's original layout classes; replace only its surface material. */
export function WorkbenchInset({
  className,
  legacyClassName,
  tone = 'default',
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  legacyClassName?: string
  tone?: 'default' | 'warning'
}) {
  return (
    <div
      {...props}
      className={cn(
        className,
        useWorkbench() ? 'mzs-inset-panel' : legacyClassName,
      )}
      data-tone={tone}
    />
  )
}

export function WorkbenchBadge({
  className,
  variant = 'default',
  ...props
}: ComponentPropsWithoutRef<typeof OriginalBadge>) {
  return useWorkbench() ? (
    <div
      {...props}
      className={cn('mzs-badge', className)}
      data-variant={variant}
    />
  ) : (
    <OriginalBadge {...props} variant={variant} className={className} />
  )
}

export const WorkbenchDataPanel = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof OriginalDataPanel>
>(function WorkbenchDataPanel(
  { className, asChild, padding = 'default', inset = false, ...props },
  ref,
) {
  const enabled = useWorkbench()
  if (!enabled)
    return (
      <OriginalDataPanel
        {...props}
        ref={ref}
        className={className}
        asChild={asChild}
        padding={padding}
        inset={inset}
      />
    )
  const Comp = asChild ? Slot : 'div'
  return (
    <Comp
      {...props}
      ref={ref}
      className={cn('mzs-data-panel', className)}
      data-padding={padding}
      data-inset={inset}
    />
  )
})
export const WorkbenchPageFrame = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof OriginalPageFrame>
>(function WorkbenchPageFrame(
  { className, asChild, desktopOnly, ...props },
  ref,
) {
  const enabled = useWorkbench()
  if (!enabled)
    return (
      <OriginalPageFrame
        {...props}
        ref={ref}
        className={className}
        asChild={asChild}
        desktopOnly={desktopOnly}
      />
    )
  const Comp = asChild ? Slot : 'div'
  return (
    <Comp
      {...props}
      ref={ref}
      className={cn('mzs-page-frame', className)}
      data-desktop-only={desktopOnly}
    />
  )
})

// Reuse the original 12-column board and its container breakpoints.
export function WorkbenchBoard({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof OriginalBoard>) {
  return (
    <OriginalBoard
      {...props}
      className={cn(className, useWorkbench() && 'mzs-board')}
    />
  )
}
export function WorkbenchBoardModule({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof OriginalBoardModule>) {
  return (
    <OriginalBoardModule
      {...props}
      className={cn(className, useWorkbench() && 'mzs-board-module')}
    />
  )
}

type SliderProps = ComponentPropsWithoutRef<typeof OriginalSlider>
const ThemedSlider = forwardRef<
  ElementRef<typeof SliderPrimitive.Root>,
  SliderProps
>(function ThemedSlider(
  {
    value,
    defaultValue,
    onValueChange,
    variant = 'default',
    valueFormat,
    className,
    ...props
  },
  ref,
) {
  const [internalValues, setInternalValues] = useState(
    defaultValue ?? [props.min ?? 0],
  )
  const values = value ?? internalValues
  return (
    <SliderPrimitive.Root
      {...props}
      ref={ref}
      className={cn('mzs-slider', className)}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(next) => {
        if (value === undefined) setInternalValues(next)
        onValueChange?.(next)
      }}
    >
      <SliderPrimitive.Track className="mzs-slider-track">
        <SliderPrimitive.Range className="mzs-slider-range" />
      </SliderPrimitive.Track>
      {Array.from({ length: Math.max(1, values.length) }, (_, index) => (
        <SliderPrimitive.Thumb
          key={index}
          className="mzs-slider-thumb"
          data-with-value={variant === 'value'}
          aria-label={props['aria-label']}
          aria-labelledby={props['aria-labelledby']}
          aria-describedby={props['aria-describedby']}
          aria-valuetext={props['aria-valuetext']}
        >
          {variant === 'value' && (
            <span>
              {values[index] === undefined
                ? ''
                : valueFormat
                  ? values[index].toFixed(
                      valueFormat === 'fixed-3'
                        ? 3
                        : valueFormat === 'fixed-2'
                          ? 2
                          : 1,
                    )
                  : values[index]}
            </span>
          )}
        </SliderPrimitive.Thumb>
      ))}
    </SliderPrimitive.Root>
  )
})
export const WorkbenchSlider = forwardRef<
  ElementRef<typeof OriginalSlider>,
  SliderProps
>(function WorkbenchSlider(props, ref) {
  return useWorkbench() ? (
    <ThemedSlider {...props} ref={ref} />
  ) : (
    <OriginalSlider {...props} ref={ref} />
  )
})
