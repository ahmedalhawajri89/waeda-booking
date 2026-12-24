import { toast } from 'vue-sonner'
import { useBookingsStore } from '@/stores/bookings'
import { resourceById } from '@/data/catalog'
import { clone } from '@/lib/clone'
import { relativeDayTime } from '@/lib/format'
import { t } from '@/i18n'

/**
 * What a drop on the calendar does: try the move, say what happened, and offer
 * the way back. Shared by every view that lets a booking be dragged.
 */
export function useBookingMove() {
  const store = useBookingsStore()

  /** @param {{ id: string, startAt: string, resourceId?: string }} to */
  function move({ id, startAt, resourceId }) {
    const before = store.byId(id) ? clone(store.byId(id)) : null
    const result = store.move(id, { startAt, resourceId })

    if (result === 'conflict') return toast.error(t('ops.move.conflict'))
    if (result === 'not_offered')
      return toast.error(t('ops.move.notOffered', { name: resourceById(resourceId)?.name ?? t('ops.move.thisPerson') }))
    if (result !== true) return

    const who =
      resourceId && resourceId !== before?.resourceId ? t('ops.move.withPerson', { name: resourceById(resourceId)?.name }) : ''
    toast.success(t('ops.move.moved', { when: relativeDayTime(startAt), who }), {
      action: { label: t('ops.move.undo'), onClick: () => before && store.restore(before) },
    })
  }

  return { move }
}
