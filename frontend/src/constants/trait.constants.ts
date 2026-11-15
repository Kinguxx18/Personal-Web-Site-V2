import { Coffee, Footprints, Gamepad2, HeartPulse, Sparkles, type LucideIcon } from 'lucide-react'
import type { TraitIconKey } from '../types/portfolio.types.ts'

// Icons for the Trait.icon options in backend/schema.ts (lucide-react).
export const TRAIT_ICONS: Record<TraitIconKey, LucideIcon> = {
  gaming: Gamepad2,
  coffee: Coffee,
  running: Footprints,
  healthy: HeartPulse,
}

export const DEFAULT_TRAIT_ICON: LucideIcon = Sparkles
