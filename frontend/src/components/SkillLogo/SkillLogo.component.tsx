import { SKILL_ICONS } from '../../constants/skillIcons.constants.ts'
import { getSkillMonogram } from '../../utils/skill.util.ts'

type SkillLogoProps = {
  name: string
  iconSlug: string | null
}

// The brand logo in its original color on a light tile (so dark logos such as
// GitHub or Next.js stay visible on the purple theme), or a monogram when the
// skill has no known logo. Decorative: the skill name is always shown next to it.
function SkillLogo({ name, iconSlug }: SkillLogoProps) {
  const icon = iconSlug && Object.hasOwn(SKILL_ICONS, iconSlug) ? SKILL_ICONS[iconSlug] : undefined

  if (!icon) {
    const monogram = getSkillMonogram(name)
    return (
      <span
        className={`skill-logo skill-logo--monogram ${monogram.length > 2 ? 'skill-logo--monogram-long' : ''}`}
        aria-hidden="true"
      >
        {monogram}
      </span>
    )
  }

  return (
    <span className="skill-logo" aria-hidden="true">
      <svg className="skill-logo__icon" viewBox="0 0 24 24" focusable="false">
        <path d={icon.path} fill={`#${icon.hex}`} />
      </svg>
    </span>
  )
}

export default SkillLogo
