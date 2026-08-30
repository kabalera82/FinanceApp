import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'

import { useDatos, type DatosHook } from '../hooks/useDatos.ts'
import { useAccion } from '../hooks/useAccion.ts'
import { useTitulo } from '../hooks/useTitulo.ts'
import type { Movimiento } from '../lib/resumen.ts'
import { Campo } from '../componentes/Campo.tsx'
import { Estado } from '../componentes/Estado.tsx'

// Calcula la fecha local de hoy (o de la fecha recibida) en formato AAAA-MM-DD, corrigiendo el desfase de zona horaria del navegador.
function fechaLocal(fecha = new Date()) {
  const desplazamiento = fecha.getTimezoneOffset() * 60_000
  return new Date(fecha.getTime() - desplazamiento).toISOString().slice(0, 10)
}

// Página de formulario para crear un movimiento nuevo o editar uno existente, según si la URL trae un id.
export default function NuevoMovimiento() {
  // Id del movimiento a editar, presente solo en la ruta de edición
  const { id } = useParams()
  const datos: DatosHook = useDatos()
  const { movimientos, categorias, cargando, error, cargar, anadir, actualizar } = datos
  const { ejecutar, error: fallo } = useAccion()
  const navegar = useNavigate()
  const ubicacion = useLocation()
  // Estamos en modo edición cuando la ruta trae un id
  const modoEdicion = id !== undefined
  const idNumerico = Number(id)
  // Buscamos el movimiento correspondiente al id, si estamos editando
  const movimiento: Movimiento | undefined = movimientos.find((item) => item.id === idNumerico)
  // Ruta a la que volver tras guardar, recordada en el estado de navegación o, por defecto, el listado
  const volverA = (ubicacion.state as { volverA?: string })?.volverA || '/movimientos'
  const hoy = fechaLocal()

  useTitulo(modoEdicion ? 'Editar movimiento' : 'Nuevo movimiento')

  // Configuramos el formulario con react-hook-form, con la fecha de hoy y campos vacíos como valores por defecto
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { fecha: hoy, descripcion: '', categoria: '', importe: '' },
  })

  useEffect(() => {
    // Si aún no tenemos el movimiento a editar, no rellenamos el formulario
    if (!movimiento) return
    // Rellenamos el formulario con los datos del movimiento encontrado, convirtiendo el importe a texto
    reset({
      fecha: movimiento.fecha,
      descripcion: movimiento.descripcion,
      categoria: movimiento.categoria,
      importe: String(movimiento.ingresos || movimiento.gastos),
    })
  }, [movimiento, reset])

  // Envía el formulario: actualiza el movimiento si estamos editando, o crea uno nuevo; si todo fue bien, navega de vuelta.
  const enviar = async (datos: Record<string, unknown>) => {
    const ok = await ejecutar(async () => {
      if (modoEdicion) await actualizar(idNumerico, datos)
      else await anadir(datos)
    })
    if (ok) void navegar(volverA)
  }

  if (cargando) {
    // Mientras se cargan los datos necesarios, mostramos un mensaje distinto según si editamos o creamos
    return (
      <Estado
        tipo="cargando"
        mensaje={modoEdicion ? 'Cargando movimiento…' : 'Cargando formulario…'}
      />
    )
  }

  if (error) {
    // Si la carga falló, mostramos el error con un botón para reintentar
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
    // En modo edición, si el id no es válido o no corresponde a ningún movimiento, avisamos de que no existe
    return <Estado tipo="error" mensaje="El movimiento solicitado no existe." />
  }

  return (
    <form className="formulario" onSubmit={(e) => void handleSubmit(enviar)(e)} noValidate>
      <h2 className="titulo-seccion">
        {modoEdicion ? 'Editar movimiento' : 'Anotar un movimiento'}
      </h2>

      {/* Campo de fecha, limitado a hoy como máximo, registrado como obligatorio */}
      <Campo
        etiqueta="Fecha"
        type="date"
        max={hoy}
        error={errors.fecha?.message}
        {...register('fecha', { required: 'Indica la fecha' })}
      />

      {/* Selector de categoría, obligatorio, con las opciones cargadas desde el contexto */}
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

      {/* Campo de descripción, obligatorio, no vacío tras recortar espacios y con longitud máxima */}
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

      {/* Campo de importe numérico, obligatorio y mayor que cero, convertido automáticamente a número */}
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
        {/* Botón de envío: se deshabilita mientras se está guardando y cambia su texto según el modo y el progreso */}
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
