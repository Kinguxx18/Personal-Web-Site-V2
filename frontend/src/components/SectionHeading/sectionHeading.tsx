import './sectionHeading.css'

type SectionHeadingProps = {
  id: string
  children: string
  accent?: boolean
}

function SectionHeading({ id, children, accent = false }: SectionHeadingProps) {
  return (
    <h2
      id={id}
      className={accent ? 'sectionHeading sectionHeadingAccent' : 'sectionHeading'}
    >
      {children}
    </h2>
  )
}

export default SectionHeading
