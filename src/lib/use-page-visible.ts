import { useSyncExternalStore } from 'react'

function subscribe(listener: () => void) {
  document.addEventListener('visibilitychange', listener)
  return () => document.removeEventListener('visibilitychange', listener)
}

/** false khi tab đang bị ẩn. */
export const usePageVisible = () => useSyncExternalStore(subscribe, () => document.visibilityState === 'visible')
