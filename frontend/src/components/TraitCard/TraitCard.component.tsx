import { DEFAULT_TRAIT_ICON, TRAIT_ICONS } from '../../constants/trait.constants.ts'
import type { Trait } from '../../types/portfolio.types.ts'
import styles from './TraitCard.module.css'

type TraitCardProps = Pick<Trait, 'icon' | 'title' | 'description'>

function TraitCard({ icon, title, description }: TraitCardProps) {
  const Icon = icon ? TRAIT_ICONS[icon] : DEFAULT_TRAIT_ICON

  return (
    <article className={styles.card}>
      <span className={styles.iconWrap}>
        <Icon className={styles.icon} aria-hidden="true" />
      </span>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.description}>{description}</p>
    </article>
  )
}

export default TraitCard
