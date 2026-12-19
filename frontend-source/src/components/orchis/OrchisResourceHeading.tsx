import type { ComponentType } from 'react'
import { useTheme } from '@/components/use-theme'
import { OrchisGameIcon } from './OrchisGameIcon'
import { OrchisWorkspaceHeading } from './OrchisWorkspaceHeading'

/** Keep the original page structure in the three built-in styles. */
export function OrchisResourceHeading({ title, icon }: { title: string; icon: string }) {
  const { themeConfig } = useTheme()
  return themeConfig.dashboardStyle === 'orchis'
    ? <OrchisWorkspaceHeading title={title} icon={icon} />
    : null
}

export function OrchisResourceIcon({ name, fallback: Fallback }: {
  name: string
  fallback?: ComponentType<{ className?: string }>
}) {
  const { themeConfig } = useTheme()
  return themeConfig.dashboardStyle === 'orchis'
    ? <OrchisGameIcon name={name} fallback={Fallback} />
    : Fallback ? <Fallback /> : null
}
