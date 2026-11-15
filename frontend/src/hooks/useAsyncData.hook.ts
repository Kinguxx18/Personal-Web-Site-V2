import { useEffect, useState } from 'react'

export type AsyncState<T> =
  | { status: 'loading' }
  | { status: 'error'; error: string }
  | { status: 'success'; data: T }

export type AsyncResult<T> = AsyncState<T> & { retry: () => void }

const LOAD_ERROR = "We couldn't load this content right now."

// Loads data when the component mounts and exposes loading/error/success
// states. The request is aborted on unmount (and on the extra StrictMode
// mount in development), so stale responses never update the state.
// `load` must be a stable function, such as a service defined at module level.
export function useAsyncData<T>(load: (signal: AbortSignal) => Promise<T>): AsyncResult<T> {
  const [state, setState] = useState<AsyncState<T>>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    load(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setState({ status: 'success', data })
      },
      () => {
        if (!controller.signal.aborted) setState({ status: 'error', error: LOAD_ERROR })
      },
    )

    return () => controller.abort()
  }, [load, attempt])

  function retry() {
    setState({ status: 'loading' })
    setAttempt((current) => current + 1)
  }

  return { ...state, retry }
}
