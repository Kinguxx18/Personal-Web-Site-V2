import type { SkillGroup } from '../../types/skill.types.ts'
import SkillLogo from '../SkillLogo/SkillLogo.component'

type SkillCategoryProps = {
  group: SkillGroup
}

function SkillCategory({ group }: SkillCategoryProps) {
  const headingId = `skills-${group.id}`
  const count = group.skills.length

  return (
    <section className="card skill-category" data-category={group.id} aria-labelledby={headingId}>
      <header className="skill-category__header">
        <h2 id={headingId} className="skill-category__title">
          {group.label}
        </h2>
        <span className="skill-category__count">
          {count} {count === 1 ? 'skill' : 'skills'}
        </span>
      </header>

      <ul className="skill-category__list">
        {group.skills.map((skill) => (
          <li key={skill.id} className="skill-category__item">
            <SkillLogo name={skill.name} iconSlug={skill.iconSlug} />
            <span className="skill-category__name">{skill.name}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default SkillCategory
