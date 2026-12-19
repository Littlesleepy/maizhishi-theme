import { HostDashboard } from '@/host/HostDashboard'
import { useTheme } from '@/components/use-theme'
import { WorkbenchProvider } from '@/components/orchis/workbench/Workbench'

export function HostEntryPage() {
  const { themeConfig } = useTheme()
  const enabled = themeConfig.dashboardStyle === 'orchis'
  return (
    <WorkbenchProvider value={enabled}>
      {enabled ? <div className="mzs-workbench min-w-0"><HostDashboard /></div> : <HostDashboard />}
    </WorkbenchProvider>
  )
}
