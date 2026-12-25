import { useEffect, useState } from 'react'

/** Trả về giá trị mới sau khi nó ngừng thay đổi trong một khoảng thời gian. */
export function useDebouncedValue<T>(value: T, delay = 400) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}
