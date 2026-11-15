import { useOutletContext } from 'react-router-dom'
import type { Profile } from '../types/portfolio.types.ts'
import type { AsyncResult } from './useAsyncData.hook.ts'

// MainLayout loads the profile once and shares it with the routed pages
// through the <Outlet> context, so About and Contact do not fetch it again.
export function useProfile(): AsyncResult<Profile> {
  return useOutletContext<AsyncResult<Profile>>()
}
