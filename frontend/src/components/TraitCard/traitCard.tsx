import './traitCard.css'
import { ChevronDown, type LucideIcon } from 'lucide-react'

type TraitCardProps = {
  icon: LucideIcon
  title: string
  description: string
}

function TraitCard({ icon: Icon, title, description }: TraitCardProps) {
  return (
    <div className="traitCard">
      <div className="traitCardHeader">
        <Icon className="traitCardIcon" aria-hidden="true" />
        <ChevronDown className="traitCardChevron" aria-hidden="true" />
      </div>
      <h3 className="traitCardTitle">{title}</h3>
      <p className="traitCardDescription">{description}</p>
    </div>
  )
}

export default TraitCard
