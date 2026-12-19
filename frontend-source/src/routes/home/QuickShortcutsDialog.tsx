import type { CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'

import { OrchisGameIcon } from '@/components/orchis/OrchisGameIcon'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'

import type { useQuickShortcuts } from './hooks/useQuickShortcuts'

type ShortcutDialogState = Pick<
  ReturnType<typeof useQuickShortcuts>,
  | 'quickShortcutIds'
  | 'quickShortcutDialogOpen'
  | 'setQuickShortcutDialogOpen'
  | 'quickShortcutSearch'
  | 'setQuickShortcutSearch'
  | 'isPluginShortcutsLoading'
  | 'filteredQuickShortcutOptions'
  | 'toggleQuickShortcut'
  | 'resetQuickShortcuts'
>

export function QuickShortcutsDialog({
  shortcuts,
  orchis = false,
}: {
  shortcuts: ShortcutDialogState
  orchis?: boolean
}) {
  const { t } = useTranslation()
  const {
    quickShortcutIds,
    quickShortcutDialogOpen,
    setQuickShortcutDialogOpen,
    quickShortcutSearch,
    setQuickShortcutSearch,
    isPluginShortcutsLoading,
    filteredQuickShortcutOptions,
    toggleQuickShortcut,
    resetQuickShortcuts,
  } = shortcuts
  return (
    <Dialog open={quickShortcutDialogOpen} onOpenChange={setQuickShortcutDialogOpen}>
      <DialogContent style={{ '--dialog-width': '46rem' } as CSSProperties}>
        <DialogHeader>
          <DialogTitle>{t('home.quickActions.dialog.title')}</DialogTitle>
          <DialogDescription>{t('home.quickActions.dialog.description')}</DialogDescription>
        </DialogHeader>
        <DialogBody viewportClassName="max-h-[60vh]">
          <div className="space-y-4 pr-1">
            <Input
              value={quickShortcutSearch}
              onChange={(event) => setQuickShortcutSearch(event.target.value)}
              placeholder={t('home.quickActions.dialog.searchPlaceholder')}
            />
            <div className="space-y-2">
              {filteredQuickShortcutOptions.map((shortcut) => {
                const Icon = shortcut.icon
                const checked = quickShortcutIds.includes(shortcut.id)
                const checkboxId = `quick-shortcut-${shortcut.id}`
                return (
                  <label
                    key={shortcut.id}
                    htmlFor={checkboxId}
                    className="hover:bg-accent/40 flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors"
                  >
                    <Checkbox
                      id={checkboxId}
                      className="mt-0.5"
                      checked={checked}
                      onCheckedChange={(value) => toggleQuickShortcut(shortcut.id, value === true)}
                    />
                    {orchis ? (
                      <OrchisGameIcon
                        name={shortcut.id}
                        href={shortcut.href}
                        fallback={Icon}
                        className="mt-0.5 h-4 w-4 shrink-0"
                      />
                    ) : (
                      <Icon className="text-muted-foreground mt-0.5 h-4 w-4 shrink-0" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-medium">{shortcut.label}</span>
                        <Badge variant="outline" className="text-[10px]">
                          {t(`home.quickActions.categories.${shortcut.category}`)}
                        </Badge>
                      </span>
                      <span className="text-muted-foreground mt-1 block text-sm">
                        {shortcut.description}
                      </span>
                    </span>
                  </label>
                )
              })}
              {filteredQuickShortcutOptions.length === 0 && (
                <div className="text-muted-foreground rounded-lg border border-dashed p-6 text-center text-sm">
                  {isPluginShortcutsLoading
                    ? t('home.quickActions.dialog.loadingPluginEntries')
                    : t('home.quickActions.dialog.noMatches')}
                </div>
              )}
            </div>
          </div>
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={resetQuickShortcuts}>
            {t('home.quickActions.dialog.restoreDefault')}
          </Button>
          <Button onClick={() => setQuickShortcutDialogOpen(false)}>
            {t('home.quickActions.dialog.done')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
