import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'

import { AdapterManagementView } from './AdapterManagementView'

afterEach(cleanup)

it('lets the preview handle adding a connection without opening the installer', () => {
  let previewOpened = false
  render(
    <AdapterManagementView
      groups={[]}
      defaults={null}
      getStatusMeta={() => ({ label: '', dotClassName: '' })}
      getUpdateState={() => ({ canUpdate: false, hasUpdate: false, title: '' })}
      onConfigure={() => {}}
      onToggle={() => {}}
      onUpdate={() => {}}
      onDelete={() => {}}
      onFailureDetails={() => {}}
      onInstalled={() => {}}
      onAddConnection={() => {
        previewOpened = true
      }}
    />
  )

  fireEvent.click(screen.getByRole('button', { name: '添加连接' }))
  expect(previewOpened).toBe(true)
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})
