import './about.css'
import SectionHeading from '../../components/SectionHeading/sectionHeading'
import TraitCard from '../../components/TraitCard/traitCard'
import { TRAITS } from './traits'
// avatar.png comes from avatar.jpg: it was cropped to the character, and the
// checkerboard background (flood fill from the edges) and the light outline
// pixels were removed.
import avatar from '../../assets/avatar.png'

function About() {
  return (
    <section className="contentBox">
      <div className="aboutHero">
        <h1 className="aboutName">JERAMY MAIRENA</h1>
        <p className="aboutRole">FULL STACK DEVELOPER</p>

        <img className="aboutAvatar" src={avatar} alt="" />

        <section className="aboutText" aria-labelledby="about-heading">
          <SectionHeading id="about-heading">About</SectionHeading>
          <p>
            I believe being a good developer goes beyond writing code. For me,
            maintaining a healthy lifestyle, exercising, and enjoying a good cup
            of coffee are important parts of keeping my mind clear and finding
            balance in my daily life. I'm also a big anime fan, and I enjoy
            exploring other interests outside of technology.
          </p>
        </section>
      </div>

      <section className="aboutTraits" aria-labelledby="traits-heading">
        <SectionHeading id="traits-heading" accent>
          Traits
        </SectionHeading>
        <ul className="aboutTraitsList">
          {TRAITS.map(({ icon, title, description }) => (
            <li key={title}>
              <TraitCard icon={icon} title={title} description={description} />
            </li>
          ))}
        </ul>
      </section>
    </section>
  )
}

export default About
