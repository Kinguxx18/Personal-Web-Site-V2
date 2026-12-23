
type PageHeaderProps = {
  title: string
  intro?: string
}

// The page's <h1> and an optional short introduction.
function PageHeader({ title, intro }: PageHeaderProps) {
  return (
    <header className="page-header">
      <h1 className="page-header__title">{title}</h1>
      {intro && <p className="page-header__intro">{intro}</p>}
    </header>
  )
}

export default PageHeader
