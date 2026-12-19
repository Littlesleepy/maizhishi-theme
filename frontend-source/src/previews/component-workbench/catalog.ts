import { nextExamples } from './next-examples'
import { businessExamples } from './business-examples'
import { logExample } from './log-example'
import { orchisExamples } from './orchis-examples'
import { publicExamples } from './public-examples'
import { compositeExamples } from './composite-examples'
import { nativeGameFormExample } from './native-game-form'

export const catalog = [...publicExamples, ...nextExamples, ...businessExamples, logExample, ...orchisExamples, ...compositeExamples, nativeGameFormExample]
const categoryOrder = ['基础', '新版业务组件', '按钮与操作', '表单', '输入与选择', '布局', '面板与容器', '浮层', '反馈']
const availableCategories = [...new Set(catalog.map(example => example.category))]
export const categories = [
  ...categoryOrder.filter(category => availableCategories.includes(category)),
  ...availableCategories.filter(category => !categoryOrder.includes(category)),
]

export function getExample(id: string) {
  return catalog.find(example => example.id === id)
}
