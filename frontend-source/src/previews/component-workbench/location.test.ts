import { describe, expect, it } from 'vitest'

import { readLocation, previewUrl } from './location'

describe('工作台独立链接', () => {
  it('从链接恢复样例、状态、主题和移动视口', () => {
    const page = readLocation('?item=button&state=sizes&style=modern&mode=dark&width=390')
    expect(page).toMatchObject({ item: 'button', state: 'sizes', style: 'modern', mode: 'dark', width: 390 })
    expect(previewUrl(page)).toBe('./component-preview.html?item=button&state=sizes&style=modern&mode=dark')
  })

  it('无效配置回落到麦之诗浅色和自适应视口', () => {
    expect(readLocation('?style=unknown&mode=invalid&width=-30&compare=other')).toMatchObject({
      style: 'orchis', mode: 'light', width: 0, compare: 'none',
    })
  })
})
