import { forwardRef } from 'react'
import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'

type CampoProps = (
  | InputHTMLAttributes<HTMLInputElement>
  | SelectHTMLAttributes<HTMLSelectElement>
  | TextareaHTMLAttributes<HTMLTextAreaElement>
) & {
  etiqueta: string
  error?: string
  as?: 'input' | 'select' | 'textarea'
  children?: ReactNode
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const Campo = forwardRef<any, CampoProps>(function Campo(
  { etiqueta, error, id: idProp, as: Elemento = 'input', children, ...props },
  ref,
) {
  const id = idProp || props.name
  const idError = error ? `${id}-error` : undefined

  return (
    <p className="campo">
      <label className="campo__etiqueta" htmlFor={id}>
        {etiqueta}
      </label>

      {/* @ts-expect-error polymorphic element accepts union of HTML attributes */}
      <Elemento
        ref={ref}
        id={id}
        className={`campo__control ${error ? 'campo__control--error' : ''}`}
        aria-invalid={Boolean(error)}
        aria-describedby={idError}
        {...props}
      >
        {children}
      </Elemento>

      {error && (
        <span className="campo__error" id={idError} role="alert">
          {error}
        </span>
      )}
    </p>
  )
})
