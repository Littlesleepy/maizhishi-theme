import { OrchisGameIcon } from './OrchisGameIcon'

export function OrchisWorkspaceHeading({ title, icon }: { title: string; icon: string }) {
  return (
    <header data-orchis-workspace-heading="">
      <span data-orchis-workspace-emblem=""><OrchisGameIcon name={icon} /></span>
      <h1>{title}</h1>
    </header>
  )
}
