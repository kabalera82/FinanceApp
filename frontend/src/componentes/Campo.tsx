import { forwardRef } from 'react'
import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'

// Props del campo: acepta los atributos propios de input, select o textarea, más la etiqueta, el error, el elemento a renderizar y los hijos (opciones de un select)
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

// Campo de formulario polimórfico (input, select o textarea) con etiqueta y mensaje de error; reenvía la ref al elemento renderizado.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const Campo = forwardRef<any, CampoProps>(function Campo(
  { etiqueta, error, id: idProp, as: Elemento = 'input', children, ...props },
  ref,
) {
  // Usamos el id recibido o, en su defecto, el name como identificador del campo
  const id = idProp || props.name
  // Calculamos el id del mensaje de error solo si hay error, para enlazarlo mediante aria-describedby
  const idError = error ? `${id}-error` : undefined

  return (
    <p className="campo">
      <label className="campo__etiqueta" htmlFor={id}>
        {etiqueta}
      </label>

      {/* Renderizamos el elemento indicado (input/select/textarea) con la ref reenviada y los atributos de accesibilidad de error */}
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
        // Si hay error, lo mostramos como alerta accesible enlazada al campo
        <span className="campo__error" id={idError} role="alert">
          {error}
        </span>
      )}
    </p>
  )
})
