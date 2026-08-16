import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'

import { useDatos } from '../hooks/useDatos.ts'
import { useAccion } from '../hooks/useAccion.ts'
import { useTitulo } from '../hooks/useTitulo.ts'
import { Campo } from '../componentes/Campo.tsx'
import { Estado } from '../componentes/Estado.tsx'

function fechaLocal(fecha = new Date()) {
  const desplazamiento = fecha.getTimezoneOffset() * 60_000
  return new Date(fecha.getTime() - desplazamiento).toISOString().slice(0, 10)
}

export default function NuevoMovimiento() {
  const { id } = useParams()
  const { movimientos, categorias, cargando, error, cargar, anadir, actualizar } = useDatos()
  const { ejecutar, error: fallo } = useAccion()
  const navegar = useNavigate()
  const ubicacion = useLocation()
  const modoEdicion = id !== undefined
  const idNumerico = Number(id)
  const movimiento = movimientos.find((item) => item.id === idNumerico)
  const volverA = (ubicacion.state as { volverA?: string })?.volverA || '/movimientos'
  const hoy = fechaLocal()

  useTitulo(modoEdicion ? 'Editar movimiento' : 'Nuevo movimiento')

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { fecha: hoy, descripcion: '', categoria: '', importe: '' },
  })

  useEffect(() => {
    if (!movimiento) return
    reset({
      fecha: movimiento.fecha,
      descripcion: movimiento.descripcion,
      categoria: movimiento.categoria,
      importe: String(movimiento.ingresos || movimiento.gastos),
    })
  }, [movimiento, reset])

  const enviar = async (datos: Record<string, unknown>) => {
    const ok = await ejecutar(async () => {
      if (modoEdicion) await actualizar(idNumerico, datos)
      else await anadir(datos)
    })
    if (ok) void navegar(volverA)
  }

  if (cargando) {
    return (
      <Estado
        tipo="cargando"
        mensaje={modoEdicion ? 'Cargando movimiento…' : 'Cargando formulario…'}
      />
    )
  }

  if (error) {
    return (
      <Estado
        tipo="error"
        mensaje={error}
        accion={
          <button className="boton" onClick={() => void cargar()} type="button">
            Reintentar
          </button>
        }
      />
    )
  }

  if (modoEdicion && (!Number.isInteger(idNumerico) || idNumerico <= 0 || !movimiento)) {
    return <Estado tipo="error" mensaje="El movimiento solicitado no existe." />
  }

  return (
    <form className="formulario" onSubmit={(e) => void handleSubmit(enviar)(e)} noValidate>
      <h2 className="titulo-seccion">
        {modoEdicion ? 'Editar movimiento' : 'Anotar un movimiento'}
      </h2>

      <Campo
        etiqueta="Fecha"
        type="date"
        max={hoy}
        error={errors.fecha?.message}
        {...register('fecha', { required: 'Indica la fecha' })}
      />

      <Campo
        etiqueta="Categoría"
        as="select"
        error={errors.categoria?.message}
        {...register('categoria', { required: 'Elige una categoría' })}
      >
        <option value="">Elige una…</option>
        {categorias.map((c) => (
          <option key={c.nombre} value={c.nombre}>
            {c.nombre}
          </option>
        ))}
      </Campo>

      <Campo
        etiqueta="Descripción"
        type="text"
        placeholder="Compra semanal, Mercadona"
        error={errors.descripcion?.message}
        {...register('descripcion', {
          required: 'Escribe una descripción',
          validate: (valor: string) => Boolean(valor.trim()) || 'Escribe una descripción',
          maxLength: { value: 200, message: 'Máximo 200 caracteres' },
        })}
      />

      <Campo
        etiqueta="Importe"
        type="number"
        step="0.01"
        min="0.01"
        inputMode="decimal"
        placeholder="0,00"
        error={errors.importe?.message}
        {...register('importe', {
          required: 'Indica el importe',
          valueAsNumber: true,
          min: { value: 0.01, message: 'El importe debe ser mayor que cero' },
        })}
      />

      {fallo && <Estado tipo="error" mensaje={fallo} />}

      <div className="formulario__acciones">
        <button className="boton boton--principal" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Guardando…' : modoEdicion ? 'Guardar cambios' : 'Guardar movimiento'}
        </button>
        <Link className="boton" to={volverA}>
          Cancelar
        </Link>
      </div>
    </form>
  )
}
