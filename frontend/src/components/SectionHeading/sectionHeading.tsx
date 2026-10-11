import './sectionHeading.css'

type SectionHeadingProps = {
  id: string
  children: string
}

function SectionHeading({ id, children }: SectionHeadingProps) {
  return (
    <h2 id={id} className="sectionHeading">
      {children}
    </h2>
  )
}

export default SectionHeading
