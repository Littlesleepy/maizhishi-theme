import {
  createContext,
  forwardRef,
  useContext,
  useId,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
import {
  Card as OriginalCard,
  CardHeader as OriginalHeader,
  CardContent as OriginalContent,
  CardFooter as OriginalFooter,
  CardTitle as OriginalTitle,
  CardDescription as OriginalDescription,
} from '@/components/ui/card'
import { OrchisGameIcon } from '../OrchisGameIcon'
import { cn } from '@/lib/utils'
import './workbench.css'

const WorkbenchContext = createContext(false)
export const WorkbenchProvider = WorkbenchContext.Provider
export function useWorkbench() {
  return useContext(WorkbenchContext)
}

export function WorkbenchHeading({
  title,
  icon,
  description,
  actions,
}: {
  title: string
  icon: string
  description?: string
  actions?: ReactNode
}) {
  return (
    <header className="mzs-page-heading">
      <span className="mzs-emblem">
        <OrchisGameIcon name={icon} />
      </span>
      <div className="mzs-heading-copy">
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="mzs-heading-actions">{actions}</div>}
    </header>
  )
}

export function WorkbenchSection({
  title,
  description,
  actions,
  legacyHeader,
  children,
  className,
  ...props
}: Omit<HTMLAttributes<HTMLElement>, 'title'> & {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  legacyHeader?: ReactNode
}) {
  const enabled = useWorkbench()
  const titleId = useId()
  if (!enabled)
    return (
      <div {...props} className={className}>
        {legacyHeader ?? (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3 sm:mb-4">
            <div>
              <h3 className="text-base font-semibold sm:text-lg">{title}</h3>
              {description && (
                <p className="text-muted-foreground mt-1 text-sm">
                  {description}
                </p>
              )}
            </div>
            {actions}
          </div>
        )}
        {children}
      </div>
    )
  return (
    <section
      {...props}
      className={cn('mzs-section', className)}
      aria-labelledby={titleId}
    >
      <header className="mzs-section-header">
        <div>
          <h2 id={titleId}>{title}</h2>
          {description && <p>{description}</p>}
        </div>
        {actions && <div className="mzs-section-actions">{actions}</div>}
      </header>
      <div className="mzs-section-body">{children}</div>
    </section>
  )
}

export function WorkbenchField({
  label,
  description,
  htmlFor,
  children,
}: {
  label: ReactNode
  description?: ReactNode
  htmlFor: string
  children: ReactNode
}) {
  const enabled = useWorkbench()
  return (
    <div className={enabled ? 'mzs-field-row' : 'space-y-3'}>
      <div>
        <label
          className={enabled ? 'mzs-field-label' : 'text-base font-semibold'}
          htmlFor={htmlFor}
        >
          {label}
        </label>
        {description && (
          <p
            className={
              enabled
                ? 'mzs-field-description'
                : 'text-sm text-muted-foreground'
            }
          >
            {description}
          </p>
        )}
      </div>
      <div className={enabled ? 'mzs-field-control' : undefined}>
        {children}
      </div>
    </div>
  )
}

export const WorkbenchCard = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement> & { variant?: 'default' | 'flat' }
>(function WorkbenchCard({ className, variant = 'default', ...props }, ref) {
  const enabled = useWorkbench()
  return enabled ? (
    <div {...props} ref={ref} data-card-variant={variant} className={cn('mzs-panel', className)} />
  ) : (
    <OriginalCard
      {...props}
      ref={ref}
      variant={variant}
      className={className}
    />
  )
})
export function WorkbenchCardHeader({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return useWorkbench() ? (
    <div {...props} className={cn('mzs-panel-header', className)} />
  ) : (
    <OriginalHeader {...props} className={className} />
  )
}
export function WorkbenchCardContent({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return useWorkbench() ? (
    <div {...props} className={cn('mzs-panel-content', className)} />
  ) : (
    <OriginalContent {...props} className={className} />
  )
}
export function WorkbenchCardFooter({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return useWorkbench() ? (
    <div {...props} className={cn('mzs-panel-footer', className)} />
  ) : (
    <OriginalFooter {...props} className={className} />
  )
}
export function WorkbenchCardTitle({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return useWorkbench() ? (
    <div {...props} className={cn('mzs-panel-title', className)} />
  ) : (
    <OriginalTitle {...props} className={className} />
  )
}
export function WorkbenchCardDescription({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return useWorkbench() ? (
    <div {...props} className={cn('mzs-panel-description', className)} />
  ) : (
    <OriginalDescription {...props} className={className} />
  )
}
