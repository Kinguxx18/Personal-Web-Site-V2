import styles from './FormField.module.css'

type FormFieldProps = {
  id: string
  label: string
  value: string
  maxLength: number
  onChange: (value: string) => void
  error?: string
  multiline?: boolean
  type?: 'text' | 'email'
  autoComplete?: string
}

function FormField({
  id,
  label,
  value,
  maxLength,
  onChange,
  error,
  multiline = false,
  type = 'text',
  autoComplete,
}: FormFieldProps) {
  const errorId = `${id}-error`
  const shared = {
    id,
    value,
    maxLength,
    autoComplete,
    className: styles.control,
    'aria-required': true,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? errorId : undefined,
  }

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>

      {multiline ? (
        <textarea {...shared} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input {...shared} type={type} onChange={(event) => onChange(event.target.value)} />
      )}

      {error && (
        <p id={errorId} className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export default FormField
