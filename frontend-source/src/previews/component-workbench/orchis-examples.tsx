import { orchisControlExamples } from './orchis-controls'
import { orchisHomeExamples } from './orchis-home'
import { orchisShellExamples } from './orchis-shell'
import type { WorkbenchExample } from './types'

export const orchisExamples: WorkbenchExample[] = [
  ...orchisControlExamples,
  ...orchisHomeExamples,
  ...orchisShellExamples,
]
