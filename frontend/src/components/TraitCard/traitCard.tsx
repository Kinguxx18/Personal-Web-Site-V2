import './traitCard.css'
import type { LucideIcon } from 'lucide-react'

type TraitCardProps = {
  icon: LucideIcon
  title: string
}

function TraitCard({ icon: Icon, title }: TraitCardProps) {
  return (
    <div className="traitCard">
      <Icon className="traitCardIcon" aria-hidden="true" />
      <span className="traitCardTitle">{title}</span>
    </div>
  )
}

export default TraitCard
