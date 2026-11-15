import styles from './Footer.module.css'

type FooterProps = {
  name?: string
}

function Footer({ name }: FooterProps) {
  const year = new Date().getFullYear()

  return (
    <footer className={styles.footer}>
      <p className={`container ${styles.copyright}`}>
        © {name ? `${name} ` : ''}
        {year}
      </p>
    </footer>
  )
}

export default Footer
