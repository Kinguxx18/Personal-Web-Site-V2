import { useEffect, useState } from 'react'
import {siAngular, siReact, siJavascript, siTypescript, siNextdotjs, siHtml5, siCss, siDotnet, siSharp, siGraphql, siNodedotjs, siExpress, siGit, siGithub, siClaude, siTerraform} from 'simple-icons'
import './skills.css'

type Skill = {
  id: string
  name: string
  category: 'frontend' | 'backend' | 'tools' | 'cloud'
  order: number
  iconSlug: string | null
}

const ICONS = {
  angular: siAngular,
  react: siReact,
  javascript: siJavascript,
  typescript: siTypescript,
  nextdotjs: siNextdotjs,
  html5: siHtml5,
  css: siCss,
  dotnet: siDotnet,
  csharp: siSharp,
  graphql: siGraphql,
  nodedotjs: siNodedotjs,
  express: siExpress,
  git: siGit,
  github: siGithub,
  claude: siClaude,
  terraform: siTerraform,
}

const CATEGORIES = [
  { label: 'Front End', value: 'frontend' },
  { label: 'Back End', value: 'backend' },
  { label: 'Tools', value: 'tools' },
  { label: 'Cloud', value: 'cloud' },
] as const

function Skills() {
  const [skills, setSkills] = useState<Skill[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchSkills() {
      try {
        const response = await fetch(
          'http://localhost:3000/api/graphql',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              query: `
                query {
                  skills(orderBy: { order: asc }) {
                    id
                    name
                    category
                    order
                    iconSlug
                  }
                }
              `,
            }),
          },
        )

        if (!response.ok) {
          throw new Error('No se pudo conectar con Keystone')
        }

        const result = await response.json()

        if (result.errors) {
          throw new Error(result.errors[0].message)
        }

        setSkills(result.data.skills)
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Ocurrió un error inesperado',
        )
      } finally {
        setLoading(false)
      }
    }

    fetchSkills()
  }, [])

  return (
    <section className="contentBox">
      <h1>Skills</h1>

      {loading && <p>Loading skills...</p>}
      {error && <p role="alert">Error: {error}</p>}

      {!loading && !error && (
        <div className="skillsSections">
          {CATEGORIES.map((category) => {
            const categorySkills = skills
              .filter((skill) => skill.category === category.value)
              .sort((a, b) => a.order - b.order)

            return (
              <section
                key={category.value}
                className="skillsSection"
              >
                <h2>{category.label}</h2>

                {categorySkills.length > 0 ? (
                  <div className="skillsGrid">
                    {categorySkills.map((skill) => {
                      const icon = skill.iconSlug
                        ? ICONS[skill.iconSlug as keyof typeof ICONS]
                        : undefined

                      return (
                        <div className="skillItem" key={skill.id}>
                          <div className="skillLogo">
                            {icon ? (
                              <svg
                                viewBox="0 0 24 24"
                                role="img"
                                aria-label={skill.name}
                                className="skillIcon"
                                style={{ color: `#${icon.hex}` }}
                              >
                                <path
                                  d={icon.path}
                                  fill="currentColor"
                                />
                              </svg>
                            ) : (
                              <span
                                className="skillFallback"
                                aria-hidden="true"
                              >
                                {skill.name.slice(0, 2).toUpperCase()}
                              </span>
                            )}
                          </div>

                          <span className="skillName">
                            {skill.name}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <p>No skills added yet.</p>
                )}
              </section>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default Skills
