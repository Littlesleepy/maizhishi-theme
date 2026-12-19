export type RuntimeState = 'loading' | 'running' | 'stopped' | 'unknown'

export function orchisRuntimeState(
  running: boolean | undefined,
  loading: boolean,
  failed: boolean
): RuntimeState {
  if (failed) return 'unknown'
  if (running === undefined) return loading ? 'loading' : 'unknown'
  return running ? 'running' : 'stopped'
}
