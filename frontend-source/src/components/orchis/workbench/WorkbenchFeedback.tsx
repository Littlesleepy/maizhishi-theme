import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type ElementRef,
  type HTMLAttributes,
} from 'react'
import * as Primitive from '@radix-ui/react-alert-dialog'
import * as Original from '@/components/ui/alert-dialog'
import * as OriginalAlert from '@/components/ui/alert'
import { cn } from '@/lib/utils'
import { useWorkbench } from './Workbench'
import { WorkbenchButton } from './WorkbenchControls'
import './settings.css'

export const WorkbenchAlertDialogContent = forwardRef<
  ElementRef<typeof Original.AlertDialogContent>,
  ComponentPropsWithoutRef<typeof Original.AlertDialogContent>
>(function WorkbenchAlertDialogContent({ className, ...props }, ref) {
  const enabled = useWorkbench()
  return (
    <Original.AlertDialogContent
      {...props}
      ref={ref}
      skin={enabled ? 'maizhishi' : undefined}
      className={cn(enabled && 'mzs-workbench mzs-confirm', className)}
    />
  )
})
export function WorkbenchAlertDialogHeader({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return useWorkbench() ? (
    <div {...props} className={cn('mzs-confirm-header', className)} />
  ) : (
    <Original.AlertDialogHeader {...props} className={className} />
  )
}
export function WorkbenchAlertDialogFooter({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return useWorkbench() ? (
    <div {...props} className={cn('mzs-confirm-footer', className)} />
  ) : (
    <Original.AlertDialogFooter {...props} className={className} />
  )
}
export const WorkbenchAlertDialogAction = forwardRef<
  ElementRef<typeof Primitive.Action>,
  ComponentPropsWithoutRef<typeof Original.AlertDialogAction>
>(function WorkbenchAlertDialogAction(
  { children, variant, className, ...props },
  ref,
) {
  return useWorkbench() ? (
    <Primitive.Action {...props} ref={ref} asChild>
      <WorkbenchButton variant={variant} className={className}>
        {children}
      </WorkbenchButton>
    </Primitive.Action>
  ) : (
    <Original.AlertDialogAction
      {...props}
      ref={ref}
      variant={variant}
      className={className}
    >
      {children}
    </Original.AlertDialogAction>
  )
})
export const WorkbenchAlertDialogCancel = forwardRef<
  ElementRef<typeof Primitive.Cancel>,
  ComponentPropsWithoutRef<typeof Original.AlertDialogCancel>
>(function WorkbenchAlertDialogCancel({ children, className, ...props }, ref) {
  return useWorkbench() ? (
    <Primitive.Cancel {...props} ref={ref} asChild>
      <WorkbenchButton variant="outline" className={className}>
        {children}
      </WorkbenchButton>
    </Primitive.Cancel>
  ) : (
    <Original.AlertDialogCancel {...props} ref={ref} className={className}>
      {children}
    </Original.AlertDialogCancel>
  )
})

export function WorkbenchAlert({
  className,
  variant = 'default',
  ...props
}: ComponentPropsWithoutRef<typeof OriginalAlert.Alert>) {
  return useWorkbench() ? (
    <div
      {...props}
      role="alert"
      className={cn('mzs-alert', className)}
      data-variant={variant}
    />
  ) : (
    <OriginalAlert.Alert {...props} variant={variant} className={className} />
  )
}
export function WorkbenchAlertTitle({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof OriginalAlert.AlertTitle>) {
  return useWorkbench() ? (
    <div {...props} className={cn('mzs-alert-title', className)} />
  ) : (
    <OriginalAlert.AlertTitle {...props} className={className} />
  )
}
export function WorkbenchAlertDescription({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof OriginalAlert.AlertDescription>) {
  return useWorkbench() ? (
    <div {...props} className={cn('mzs-alert-description', className)} />
  ) : (
    <OriginalAlert.AlertDescription {...props} className={className} />
  )
}
