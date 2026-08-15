import { forwardRef } from 'react';

export const Campo = forwardRef(function Campo(
  { etiqueta, error, id: idProp, as: Elemento = 'input', children, ...props },
  ref
) {
  const id = idProp || props.name;
  const idError = error ? `${id}-error` : undefined;

  return (
    <p className="campo">
      <label className="campo__etiqueta" htmlFor={id}>
        {etiqueta}
      </label>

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
  );
});
