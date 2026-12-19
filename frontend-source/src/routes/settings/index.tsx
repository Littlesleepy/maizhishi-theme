import { useNavigate, useRouterState } from '@tanstack/react-router'
import {
  Bot,
  Info,
  Palette,
  Settings,
  Shield,
  SlidersHorizontal,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { HostDashboard } from '@/host/HostDashboard'
import { useHostRuntime } from '@/host/state'
import { cn } from '@/lib/utils'
import { useTheme } from '@/components/use-theme'
import { OrchisGameIcon } from '@/components/orchis/OrchisGameIcon'
import { WorkbenchProvider } from '@/components/orchis/workbench/Workbench'
import {
  WorkbenchTabsList as TabsList,
  WorkbenchTabsTrigger as TabsTrigger,
} from '@/components/orchis/workbench/WorkbenchControls'

import { Tabs, TabsContent } from '@/components/ui/tabs'

import { AboutTab } from './AboutTab'
import { AppearanceTab } from './AppearanceTab'
import { GeneralTab } from './GeneralTab'
import { OtherTab } from './OtherTab'
import { SecurityTab } from './SecurityTab'

type SettingsTab =
  | 'bots'
  | 'general'
  | 'appearance'
  | 'security'
  | 'other'
  | 'about'
const SETTINGS_TABS: SettingsTab[] = [
  'general',
  'bots',
  'appearance',
  'security',
  'other',
  'about',
]
const SETTINGS_TAB_ITEMS = {
  general: {
    label: 'settings.tabs.general',
    icon: SlidersHorizontal,
    gameIcon: '/settings',
  },
  bots: { label: 'hostManager.title', icon: Bot, gameIcon: 'settings:bots' },
  appearance: {
    label: 'settings.tabs.appearance',
    icon: Palette,
    gameIcon: 'settings:appearance',
  },
  security: {
    label: 'settings.tabs.security',
    icon: Shield,
    gameIcon: 'settings:security',
  },
  other: {
    label: 'settings.tabs.other',
    icon: Settings,
    gameIcon: 'settings:other',
  },
  about: {
    label: 'settings.tabs.about',
    icon: Info,
    gameIcon: 'settings:about',
  },
}

// 独立设置页，滚动由主内容区统一管理。
export function SettingsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const runtime = useHostRuntime()
  const { themeConfig } = useTheme()
  const orchis = themeConfig.dashboardStyle === 'orchis'
  const search = useRouterState({ select: (state) => state.location.searchStr })
  const hash = useRouterState({ select: (state) => state.location.hash })
  const searchTab =
    new URLSearchParams(search).get('tab') ?? hash.replace(/^#/, '')
  const activeTab: SettingsTab =
    SETTINGS_TABS.includes(searchTab as SettingsTab) &&
    (searchTab !== 'bots' || runtime.host)
      ? (searchTab as SettingsTab)
      : 'general'

  const handleTabChange = (value: string) => {
    const params = new URLSearchParams(search)
    if (value === 'general') {
      params.delete('tab')
    } else {
      params.set('tab', value)
    }
    params.delete('mode')
    const nextSearch = params.size ? `?${params.toString()}` : ''
    void navigate({ href: `/settings${nextSearch}`, replace: true })
  }

  return (
    <WorkbenchProvider value={orchis}>
      <div
        data-settings-page=""
        className={cn(
          'min-w-0 p-4 sm:p-6',
          orchis && 'mzs-workbench mzs-settings-page',
        )}
      >
        {/* WebUI 设置标签页 */}
        <Tabs
          value={activeTab}
          onValueChange={handleTabChange}
          className="w-full min-w-0"
        >
          <div className="-mx-1 shrink-0 overflow-x-auto px-1 pb-1 sm:mx-0 sm:overflow-visible sm:p-0">
            <TabsList
              className={cn(
                'inline-grid h-auto w-max min-w-full gap-1 p-1 sm:w-full',
                runtime.host ? 'grid-cols-6' : 'grid-cols-5',
              )}
            >
              {SETTINGS_TABS.map((tab) => {
                if (tab === 'bots' && !runtime.host) return null
                const { icon: Icon, gameIcon, label } = SETTINGS_TAB_ITEMS[tab]
                return (
                  <TabsTrigger
                    key={tab}
                    data-dashboard-settings-tabs="true"
                    value={tab}
                    className="min-w-[5.5rem] gap-1 px-3 text-sm sm:min-w-0 sm:gap-2 sm:text-base"
                  >
                    {orchis ? (
                      <OrchisGameIcon name={gameIcon} fallback={Icon} />
                    ) : (
                      <Icon
                        className="h-3.5 w-3.5 sm:h-4 sm:w-4"
                        strokeWidth={2}
                        fill="none"
                      />
                    )}
                    <span>{t(label)}</span>
                  </TabsTrigger>
                )
              })}
            </TabsList>
          </div>

          <div className="mt-4 pb-16 sm:mt-6 sm:pb-20">
            <TabsContent value="general" className="mt-0">
              <GeneralTab />
            </TabsContent>

            {runtime.host && (
              <TabsContent value="bots" className="mt-0">
                <HostDashboard embedded />
              </TabsContent>
            )}

            <TabsContent value="appearance" className="mt-0">
              <AppearanceTab />
            </TabsContent>

            <TabsContent value="security" className="mt-0">
              <SecurityTab />
            </TabsContent>

            <TabsContent value="other" className="mt-0">
              <OtherTab />
            </TabsContent>

            <TabsContent value="about" className="mt-0">
              <AboutTab />
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </WorkbenchProvider>
  )
}
