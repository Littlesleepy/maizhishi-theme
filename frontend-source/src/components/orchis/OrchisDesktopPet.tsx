import { useQuery } from '@tanstack/react-query'
import { useHostRuntime } from '@/host/state'
import { getDesktopPetStatus } from '@/lib/desktop-pet-api'
import { DesktopPetCardActions, DesktopPetCardBody } from '@/routes/observation/DesktopPetCard'
import { OrchisPanel } from './OrchisPrimitives'

export function OrchisDesktopPet() {
  const { selected_bot_id } = useHostRuntime()
  const status = useQuery({
    queryKey: ['desktop-pet-status', selected_bot_id],
    queryFn: ({ signal }) => getDesktopPetStatus(signal),
    refetchInterval: (query) => (query.state.data?.enabled ? 3_000 : 30_000),
    retry: false,
  })

  return (
    <OrchisPanel title="桌宠" icon="spark" actions={<DesktopPetCardActions />} className="orchis-pet-card">
      {status.data?.enabled ? (
        <DesktopPetCardBody status={status.data} onChanged={() => void status.refetch()} />
      ) : (
        <p className="detail-note" role="status">
          {status.isError ? '暂时无法读取桌宠状态' : status.isPending ? '正在读取桌宠状态…' : '桌宠未启用'}
        </p>
      )}
    </OrchisPanel>
  )
}
