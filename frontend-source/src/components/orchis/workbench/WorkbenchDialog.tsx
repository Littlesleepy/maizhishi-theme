import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type ElementRef,
  type HTMLAttributes,
} from 'react'
import * as Original from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { useWorkbench } from './Workbench'

export const WorkbenchDialogContent = forwardRef<
  ElementRef<typeof Original.DialogContent>,
  ComponentPropsWithoutRef<typeof Original.DialogContent>
>(function WorkbenchDialogContent({ className, ...props }, ref) {
  const enabled = useWorkbench()
  return (
    <Original.DialogContent
      {...props}
      ref={ref}
      skin={enabled ? 'maizhishi' : undefined}
      className={cn(enabled && 'mzs-workbench mzs-dialog', className)}
    />
  )
})
export function WorkbenchDialogHeader({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return useWorkbench() ? (
    <div {...props} className={cn('mzs-dialog-header', className)} />
  ) : (
    <Original.DialogHeader {...props} className={className} />
  )
}
export function WorkbenchDialogFooter({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return useWorkbench() ? (
    <div {...props} className={cn('mzs-dialog-footer', className)} />
  ) : (
    <Original.DialogFooter {...props} className={className} />
  )
}
