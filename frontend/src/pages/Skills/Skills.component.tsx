import PageHeader from '../../components/PageHeader/PageHeader.component'
import SkillCategory from '../../components/SkillCategory/SkillCategory.component'
import StatusMessage from '../../components/StatusMessage/StatusMessage.component'
import { useAsyncData } from '../../hooks/useAsyncData.hook.ts'
import { fetchSkills } from '../../services/skills.service.ts'
import { groupSkillsByCategory } from '../../utils/skill.util.ts'
import styles from './Skills.module.css'

function Skills() {
  const skills = useAsyncData(fetchSkills)

  return (
    <>
      <PageHeader title="Skills" intro="Technologies and tools I work with, grouped by area." />

      {skills.status === 'loading' && <StatusMessage kind="loading">Loading skills…</StatusMessage>}

      {skills.status === 'error' && (
        <StatusMessage kind="error" onRetry={skills.retry}>
          {skills.error}
        </StatusMessage>
      )}

      {skills.status === 'success' &&
        (skills.data.length === 0 ? (
          <StatusMessage kind="empty">No skills have been added yet.</StatusMessage>
        ) : (
          <div className={styles.categories}>
            {groupSkillsByCategory(skills.data).map((group) => (
              <SkillCategory key={group.id} group={group} />
            ))}
          </div>
        ))}
    </>
  )
}

export default Skills
