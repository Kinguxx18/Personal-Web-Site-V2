import styles from './SectionHeading.module.css'

type SectionHeadingProps = {
  id: string
  children: string
}

function SectionHeading({ id, children }: SectionHeadingProps) {
  return (
    <h2 id={id} className={styles.heading}>
      {children}
    </h2>
  )
}

export default SectionHeading
