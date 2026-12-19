import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type ElementRef,
} from 'react'
import * as Primitive from '@radix-ui/react-accordion'
import * as Original from '@/components/ui/accordion'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useWorkbench } from './Workbench'

export const WorkbenchAccordionItem = forwardRef<
  ElementRef<typeof Primitive.Item>,
  ComponentPropsWithoutRef<typeof Primitive.Item>
>(function WorkbenchAccordionItem({ className, ...props }, ref) {
  return useWorkbench() ? (
    <Primitive.Item
      {...props}
      ref={ref}
      className={cn('mzs-fold', className)}
    />
  ) : (
    <Original.AccordionItem {...props} ref={ref} className={className} />
  )
})
export const WorkbenchAccordionTrigger = forwardRef<
  ElementRef<typeof Primitive.Trigger>,
  ComponentPropsWithoutRef<typeof Primitive.Trigger>
>(function WorkbenchAccordionTrigger({ className, children, ...props }, ref) {
  return useWorkbench() ? (
    <Primitive.Header>
      <Primitive.Trigger
        {...props}
        ref={ref}
        className={cn('mzs-fold-trigger', className)}
      >
        {children}
        <ChevronDown aria-hidden="true" />
      </Primitive.Trigger>
    </Primitive.Header>
  ) : (
    <Original.AccordionTrigger {...props} ref={ref} className={className}>
      {children}
    </Original.AccordionTrigger>
  )
})
export const WorkbenchAccordionContent = forwardRef<
  ElementRef<typeof Primitive.Content>,
  ComponentPropsWithoutRef<typeof Primitive.Content>
>(function WorkbenchAccordionContent({ className, ...props }, ref) {
  return useWorkbench() ? (
    <Primitive.Content
      {...props}
      ref={ref}
      className={cn('mzs-fold-content', className)}
    />
  ) : (
    <Original.AccordionContent {...props} ref={ref} className={className} />
  )
})
