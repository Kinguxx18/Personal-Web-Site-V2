import type { SkillGroup } from '../../types/skill.types.ts'
import SkillLogo from '../SkillLogo/SkillLogo.component'
import styles from './SkillCategory.module.css'

type SkillCategoryProps = {
  group: SkillGroup
}

function SkillCategory({ group }: SkillCategoryProps) {
  const headingId = `skills-${group.id}`
  const count = group.skills.length

  return (
    <section className={styles.category} data-category={group.id} aria-labelledby={headingId}>
      <header className={styles.header}>
        <h2 id={headingId} className={styles.title}>
          {group.label}
        </h2>
        <span className={styles.count}>
          {count} {count === 1 ? 'skill' : 'skills'}
        </span>
      </header>

      <ul className={styles.list}>
        {group.skills.map((skill) => (
          <li key={skill.id} className={styles.item}>
            <SkillLogo name={skill.name} iconSlug={skill.iconSlug} />
            <span className={styles.name}>{skill.name}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default SkillCategory
