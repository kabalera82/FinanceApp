# 💰 Finapp

Una aplicación web sencilla para llevar el control de ingresos y gastos sin depender de una base de datos externa. Permite registrar movimientos, consultar la actividad mensual y mantener un balance acumulado de forma clara.

## ✨ Qué permite hacer

- Consultar todos los movimientos o filtrarlos por mes.
- Registrar ingresos y gastos.
- Editar y eliminar movimientos existentes.
- Calcular automáticamente el balance acumulado.
- Mantener IDs numéricos estables y legibles.
- Guardar la información localmente en un archivo CSV.

## 🧰 Stack

| Parte | Tecnología |
| --- | --- |
| Frontend | React + Vite |
| Backend | Node.js + Express |
| API | REST |
| Persistencia | CSV |
| Pruebas | Node Test Runner |

## 🗂️ Estructura del proyecto

```text
Finapp/
├── frontend/  # Interfaz web
├── backend/   # API y almacenamiento CSV
└── docs/      # Guías y documentación técnica
```

## 🔌 API principal

La API está disponible en `http://localhost:3000` y expone las siguientes rutas:

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/api/movimientos` | Lista los movimientos |
| `POST` | `/api/movimientos` | Crea un movimiento |
| `PUT` | `/api/movimientos/:id` | Actualiza un movimiento |
| `DELETE` | `/api/movimientos/:id` | Elimina un movimiento |
| `GET` | `/api/categorias` | Lista las categorías disponibles |

## 🚀 Puesta en marcha

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

El backend necesita un archivo `.env` con estas variables:

| Variable | Descripción | Valor de ejemplo |
| --- | --- | --- |
| `PORT` | Puerto en el que escucha el servidor Express | `3000` |
| `MOVIMIENTOS_CSV` | Ruta al fichero CSV donde se guardan los movimientos | `./data/movimientos.csv` |

### 2. Frontend

En otra terminal:

```bash
cd frontend
npm install
npm run dev
```

Vite mostrará la dirección local desde la que abrir la aplicación.

## ✅ Verificación

```bash
# Pruebas del backend
cd backend
npm test

# Build de producción del frontend
cd frontend
npm run build
```

## 📚 Documentación

La arquitectura, las validaciones y el flujo de desarrollo se explican con más detalle en la [guía de desarrollo](docs/guia.md).
