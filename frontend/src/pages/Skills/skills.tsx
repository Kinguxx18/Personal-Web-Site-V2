import './skills.css'

const CATEGORIES = ['Front End', 'Back End', 'Tools', 'Cloud']

function Skills() {
  return (
    <section className="contentBox">
      <h1>Skills</h1>

      <div className="skillsSections">
        {CATEGORIES.map((category) => (
          <section key={category} className="skillsSection">
            <h2>{category}</h2>
          </section>
        ))}
      </div>
    </section>
  )
}

export default Skills
