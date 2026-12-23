import { DEFAULT_TRAIT_ICON, TRAIT_ICONS } from '../../constants/trait.constants.ts'
import type { Trait } from '../../types/profile.types.ts'

type TraitCardProps = Pick<Trait, 'icon' | 'title' | 'description'>

function TraitCard({ icon, title, description }: TraitCardProps) {
  const Icon = icon ? TRAIT_ICONS[icon] : DEFAULT_TRAIT_ICON

  return (
    <article className="card trait-card">
      <span className="trait-card__icon-wrap">
        <Icon className="trait-card__icon" aria-hidden="true" />
      </span>
      <h3 className="trait-card__title">{title}</h3>
      <p className="trait-card__description">{description}</p>
    </article>
  )
}

export default TraitCard
