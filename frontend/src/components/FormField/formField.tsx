import './formField.css'

type FormFieldProps = {
  id: string
  label: string
  value: string
  maxLength: number
  onChange: (value: string) => void
  error?: string
  multiline?: boolean
  type?: 'text' | 'email'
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
}: FormFieldProps) {
  const errorId = `${id}-error`
  const shared = {
    id,
    value,
    maxLength,
    className: 'formFieldControl',
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? errorId : undefined,
  }

  return (
    <div className="formField">
      <label className="formFieldLabel" htmlFor={id}>
        {label}
      </label>

      {multiline ? (
        <textarea {...shared} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input {...shared} type={type} onChange={(event) => onChange(event.target.value)} />
      )}

      {error && (
        <p id={errorId} className="formFieldError" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export default FormField
