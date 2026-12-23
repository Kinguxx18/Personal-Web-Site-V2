
type SectionHeadingProps = {
  id: string
  children: string
}

function SectionHeading({ id, children }: SectionHeadingProps) {
  return (
    <h2 id={id} className="section-heading">
      {children}
    </h2>
  )
}

export default SectionHeading
