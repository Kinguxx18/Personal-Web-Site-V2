// The trait icons come from lucide-react (https://lucide.dev), an open-source
// SVG icon library installed with npm.
import { Coffee, Footprints, Gamepad2, HeartPulse, type LucideIcon } from 'lucide-react'

export type Trait = {
  icon: LucideIcon
  title: string
  description: string
}

export const TRAITS: Trait[] = [
  {
    icon: Gamepad2,
    title: 'Gaming',
    description: 'Games inspire my eye for detail, interaction, and immersive experiences.',
  },
  {
    icon: Coffee,
    title: 'Coffee',
    description: 'Coffee is part of my daily routine and keeps me energized while I learn and build.',
  },
  {
    icon: Footprints,
    title: 'Running',
    description: 'Running helps me stay disciplined, clear my mind, and keep moving forward.',
  },
  {
    icon: HeartPulse,
    title: 'Healthy Lifestyle',
    description:
      'I value maintaining a healthy lifestyle and finding balance between work, learning, and personal well-being.',
  },
]
