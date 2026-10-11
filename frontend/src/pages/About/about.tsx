import './about.css'
import { Coffee, Footprints, Gamepad2, HeartPulse } from 'lucide-react'
import SectionHeading from '../../components/SectionHeading/sectionHeading'
import TraitCard from '../../components/TraitCard/traitCard'
// avatar.png viene de avatar.jpg: se recortó al personaje y se quitó el fondo
// de tablero (flood fill desde los bordes) y los píxeles claros del contorno.
import avatar from '../../assets/avatar.png'

const TRAITS = [
  { icon: Gamepad2, title: 'Gaming' },
  { icon: Coffee, title: 'Coffee' },
  { icon: Footprints, title: 'Running' },
  { icon: HeartPulse, title: 'Healthy Lifestyle' },
]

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
        <SectionHeading id="traits-heading">Traits</SectionHeading>
        <ul className="aboutTraitsList">
          {TRAITS.map(({ icon, title }) => (
            <li key={title}>
              <TraitCard icon={icon} title={title} />
            </li>
          ))}
        </ul>
      </section>
    </section>
  )
}

export default About
