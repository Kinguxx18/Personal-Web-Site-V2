import styles from './PageHeader.module.css'

type PageHeaderProps = {
  title: string
  intro?: string
}

// The page's <h1> and an optional short introduction.
function PageHeader({ title, intro }: PageHeaderProps) {
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>{title}</h1>
      {intro && <p className={styles.intro}>{intro}</p>}
    </header>
  )
}

export default PageHeader
