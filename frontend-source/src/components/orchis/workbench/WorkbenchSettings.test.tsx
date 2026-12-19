import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { WorkbenchProvider } from './Workbench'
import { WorkbenchSlider, WorkbenchDataPanel } from './WorkbenchSettings'
import { WorkbenchButton } from './WorkbenchControls'
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogTitle,
  AlertDialogDescription,
} from '@/components/ui/alert-dialog'
import {
  WorkbenchAlertDialogContent,
  WorkbenchAlertDialogAction,
  WorkbenchAlertDialogCancel,
} from './WorkbenchFeedback'

beforeEach(() => {
  Element.prototype.hasPointerCapture = vi.fn(() => false)
  Element.prototype.setPointerCapture = vi.fn()
  Element.prototype.releasePointerCapture = vi.fn()
})
afterEach(cleanup)

describe('Settings controls retain the original interactions', () => {
  it.each([true, false])('keeps a normal data panel distinct from an explicit inset (theme=%s)', (enabled) => {
    render(<WorkbenchProvider value={enabled}><WorkbenchDataPanel data-testid="plain">正文</WorkbenchDataPanel><WorkbenchDataPanel inset data-testid="inset">内嵌读数</WorkbenchDataPanel></WorkbenchProvider>)
    expect(screen.getByTestId('plain')).toHaveAttribute('data-inset', 'false')
    expect(screen.getByTestId('inset')).toHaveAttribute('data-inset', 'true')
  })
  it.each([true, false])(
    'updates an uncontrolled slider using the keyboard (theme=%s)',
    async (enabled) => {
      const changed = vi.fn()
      render(
        <WorkbenchProvider value={enabled}>
          <WorkbenchSlider
            aria-label="日志缓存"
            defaultValue={[10]}
            min={0}
            max={20}
            step={1}
            onValueChange={changed}
            variant="value"
          />
        </WorkbenchProvider>,
      )
      const slider = screen.getByRole('slider', { name: '日志缓存' })
      slider.focus()
      await userEvent.setup().keyboard('{ArrowRight}')
      expect(slider).toHaveAttribute('aria-valuenow', '11')
      expect(changed).toHaveBeenCalledWith([11])
      expect(slider).toHaveTextContent('11')
    },
  )

  it.each([true, false])(
    'cancels a portalled confirmation without running the action (theme=%s)',
    async (enabled) => {
      const confirmed = vi.fn()
      render(
        <WorkbenchProvider value={enabled}>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <WorkbenchButton>重置</WorkbenchButton>
            </AlertDialogTrigger>
            <WorkbenchAlertDialogContent>
              <AlertDialogTitle>确认重置</AlertDialogTitle>
              <AlertDialogDescription>
                取消会保留现有设置。
              </AlertDialogDescription>
              <WorkbenchAlertDialogCancel>取消</WorkbenchAlertDialogCancel>
              <WorkbenchAlertDialogAction onClick={confirmed}>
                确认
              </WorkbenchAlertDialogAction>
            </WorkbenchAlertDialogContent>
          </AlertDialog>
        </WorkbenchProvider>,
      )
      const user = userEvent.setup(),
        trigger = screen.getByRole('button', { name: '重置' })
      await user.click(trigger)
      expect(screen.getByRole('alertdialog')).toBeVisible()
      await user.click(screen.getByRole('button', { name: '取消' }))
      expect(confirmed).not.toHaveBeenCalled()
      await waitFor(() => expect(trigger).toHaveFocus())
      await user.click(trigger)
      await user.click(screen.getByRole('button', { name: '确认' }))
      expect(confirmed).toHaveBeenCalledTimes(1)
    },
  )
})
