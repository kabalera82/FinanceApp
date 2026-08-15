# FinanApp

---

## Backend

---

## Fase 1 · Proyecto y servidor minimo

### 1.1 Crear carpeta e inicializar

```bash
mkdir -p finanzas-api && cd finanzas-api
npm init -y
```

Abrir `package.json` y reemplazar la seccion `scripts`:

```json
{
  "name": "backend",
  "version": "1.0.0",
  "description": "",
  "main": "main.js",
  "scripts": {
    "start": "node main.js",
    "dev": "node --watch main.js"
  }
}
```

> `--watch` reinicia el servidor automaticamente al guardar cambios.

### 1.2 Instalar dependencias

```bash
npm install express cors dotenv
```

- `express` — servidor HTTP
- `cors` — permite peticiones desde otro origen (el frontend)
- `dotenv` — lee variables de entorno desde `.env`

### 1.3 Crear `.env` y `.env.example`

```bash
mkdir src
```

`.env.example`:
```
PORT=3000
```

`.env`:
```
PORT=3000
```

### 1.4 Crear `src/index.js` — version minima

```js
require('dotenv').config();

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Ejemplos de pruebas
app.get('/', (req, res) => {
    res.send(
        '<h1>FinanApp</h1>' +
        '<script>alert("Servidor backend funcionando correctamente")</script>'
    );
});

app.get('/ping', (req, res) => {
    res.json({ ok: true, message: 'pong' });
});

app.listen(PORT, () => console.log(`Servidor escuchando en el puerto ${PORT}`));
```

### CHECKPOINT 1

```bash
npm run dev
```

En otra terminal:

```bash
curl http://localhost:3000/ping
```

Resultado esperado:
```json
{"ok":true}
```

Si ves eso, el servidor funciona. Sigue adelante.

---

## Fase 2 · Constantes: catalogo de categorias

### 2.1 Crear `src/constants/categorias.js`

```js
const CATEGORIAS = [
  'Nomina',
  'Otros Ingresos',
  'Vivienda',
  'Alimentacion',
  'Suministros',
  'Transporte',
  'Salud',
  'Ocio y Cultura',
  'Educacion',
  'Comunicaciones',
  'Seguros',
  'Ahorro/Inversion',
  'Otros'
];

// El resto son gastos. Ahorro/Inversion sale del disponible, asi que cuenta como gasto.
const CATEGORIAS_INGRESO = ['Nomina', 'Otros Ingresos'];

module.exports = { CATEGORIAS, CATEGORIAS_INGRESO };
```

> Nota: en el proyecto real se usan tildes (`Nómina`, `Alimentación`, etc.). Aqui se muestran sin tildes para legibilidad de la guia. **Usa las tildes en tu codigo real.**

### CHECKPOINT 2

```bash
node -e "const c = require('./src/constants/categorias'); console.log(c.CATEGORIAS.length, 'categorias'); console.log(c.CATEGORIAS_INGRESO);"
```

Resultado esperado:
```
13 categorias
[ 'Nomina', 'Otros Ingresos' ]
```

---

## Fase 3 · Servicio: leer y escribir CSV

Este es el archivo mas largo del backend. Se construye en partes.

### 3.1 Crear `src/services/movimientos.service.js` — solo lectura CSV

```js
const fs = require('fs');
const path = require('path');
const { CATEGORIAS, CATEGORIAS_INGRESO } = require('../constants/categorias');

const RUTA = path.join(__dirname, '..', '..', 'data', 'movimientos.csv');
const COLUMNAS = ['Fecha', 'Mes', 'Descripcion', 'Categoria', 'Ingresos', 'Gastos', 'Balance'];
```

> En el proyecto real las columnas llevan tildes: `Descripción`, `Categoría`. Usala en tu codigo.

### 3.2 Parser CSV con soporte de comillas

El motivo de escribir un parser propio: `split(',')` rompe si la descripcion contiene comas (ejemplo: `"Compra semanal, Mercadona"`).

Anadir debajo de las constantes:

```js
function parsearCsv(texto) {
  const filas = [];
  let fila = [];
  let campo = '';
  let entreComillas = false;

  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];

    if (entreComillas) {
      if (c !== '"') campo += c;
      else if (texto[i + 1] === '"') { campo += '"'; i++; }
      else entreComillas = false;
    } else if (c === '"') {
      entreComillas = true;
    } else if (c === ',') {
      fila.push(campo);
      campo = '';
    } else if (c === '\n') {
      fila.push(campo);
      filas.push(fila);
      fila = [];
      campo = '';
    } else {
      campo += c;
    }
  }
  if (campo || fila.length) { fila.push(campo); filas.push(fila); }

  return filas.filter(f => f.some(v => v.trim()));
}
```

Que hace cada caso:
- `""` dentro de comillas = comilla literal escapada
- `,` fuera de comillas = separador de campo
- `\n` fuera de comillas = fin de fila
- Cualquier otro caracter = se acumula en el campo actual

### 3.3 Funcion `leerCsv()`

```js
function leerCsv() {
  if (!fs.existsSync(RUTA)) return [];

  let texto = fs.readFileSync(RUTA, 'utf-8');
  if (texto.charCodeAt(0) === 0xfeff) texto = texto.slice(1); // BOM de Excel
  texto = texto.replace(/\r\n?/g, '\n');

  const filas = parsearCsv(texto);
  if (filas.length < 2) return [];

  return filas.slice(1).map(f => ({
    fecha: (f[0] || '').trim(),
    mes: (f[1] || '').trim(),
    descripcion: (f[2] || '').trim(),
    categoria: (f[3] || '').trim(),
    ingresos: Number(f[4]) || 0,
    gastos: Number(f[5]) || 0,
    balance: 0
  }));
}
```

Detalles:
- `charCodeAt(0) === 0xfeff` — BOM que mete Excel al guardar UTF-8
- `filas.slice(1)` — la primera fila son las cabeceras
- `balance: 0` — se recalcula siempre, nunca se confia en el valor del disco

### 3.4 Funcion `escapar()` y `escribirCsv()`

```js
function escapar(valor) {
  const texto = String(valor ?? '');
  return /[",\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
}

function escribirCsv(movimientos) {
  const lineas = movimientos.map(m =>
    [m.fecha, m.mes, m.descripcion, m.categoria,
     m.ingresos.toFixed(2), m.gastos.toFixed(2), m.balance.toFixed(2)]
      .map(escapar).join(',')
  );

  const contenido = [COLUMNAS.join(','), ...lineas].join('\n') + '\n';

  fs.writeFileSync(`${RUTA}.tmp`, contenido, 'utf-8');
  fs.renameSync(`${RUTA}.tmp`, RUTA);
}
```

Escritura segura:
1. Escribe en `movimientos.csv.tmp`
2. Renombra a `movimientos.csv`
3. Si el proceso muere a mitad de escritura, el archivo original no se corrompe

### CHECKPOINT 3

Crear `data/movimientos.csv` manualmente para probar:

```bash
mkdir -p data
```

`data/movimientos.csv`:
```
Fecha,Mes,Descripcion,Categoria,Ingresos,Gastos,Balance
2026-08-01,2026-08,Alquiler,Vivienda,0.00,800.00,-800.00
```

Probar lectura:

```bash
node -e "const s = require('./src/services/movimientos.service'); console.log(s);"
```

Si no da error de sintaxis, el modulo carga bien. (Aun no exporta funciones publicas, eso viene en la Fase 4.)

---

## Fase 4 · Servicio: validacion y logica de negocio

Anadir al mismo archivo `movimientos.service.js`, despues de `escribirCsv`:

### 4.1 Funcion auxiliar `error()`

```js
function error(mensaje) {
  const e = new Error(mensaje);
  e.status = 400;
  return e;
}
```

> Crea errores con `.status = 400` para que el middleware de errores los distinga de errores 500.

### 4.2 Calculo de balances

```js
function calcularBalances(movimientos) {
  const ordenados = [...movimientos].sort((a, b) => a.fecha.localeCompare(b.fecha));
  let acumulado = 0;

  for (const mov of ordenados) {
    acumulado += Math.round(mov.ingresos * 100) - Math.round(mov.gastos * 100);
    mov.balance = acumulado / 100;
  }
  return ordenados;
}
```

Por que centimos:
- `0.1 + 0.2` en JS = `0.30000000000000004`
- `10 + 20` en centimos = `30` → `30 / 100` = `0.30` exacto

Por que reordenar:
- Si se crea un movimiento con fecha pasada, todos los balances posteriores cambian
- Se recalcula siempre desde el primero

### 4.3 Validacion de importes

```js
function importe(valor, campo) {
  if (valor === undefined || valor === null || valor === '') return 0;

  const numero = Number(valor);
  if (!Number.isFinite(numero) || numero < 0) {
    throw error(`${campo} debe ser un numero positivo`);
  }
  return Math.round(numero * 100) / 100;
}
```

### 4.4 Validacion completa

```js
function validar(datos) {
  const fecha = String(datos.fecha || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    throw error('fecha debe tener formato YYYY-MM-DD');
  }

  const [anio, mes, dia] = fecha.split('-').map(Number);
  const diasDelMes = new Date(Date.UTC(anio, mes, 0)).getUTCDate();
  if (mes < 1 || mes > 12 || dia < 1 || dia > diasDelMes) {
    throw error(`la fecha ${fecha} no existe en el calendario`);
  }

  const descripcion = String(datos.descripcion || '').trim();
  if (!descripcion) throw error('descripcion es obligatoria');

  const categoria = String(datos.categoria || '').trim();
  if (!CATEGORIAS.includes(categoria)) {
    throw error(`categoria debe ser una de: ${CATEGORIAS.join(', ')}`);
  }

  const ingresos = importe(datos.ingresos, 'ingresos');
  const gastos = importe(datos.gastos, 'gastos');

  if (!ingresos && !gastos) throw error('indica un importe en ingresos o en gastos');
  if (ingresos && gastos) throw error('un movimiento es ingreso o gasto, no ambos');

  const esIngreso = CATEGORIAS_INGRESO.includes(categoria);
  if (esIngreso && gastos) throw error(`"${categoria}" es categoria de ingreso`);
  if (!esIngreso && ingresos) throw error(`"${categoria}" es categoria de gasto`);

  return { fecha, mes: fecha.slice(0, 7), descripcion, categoria, ingresos, gastos, balance: 0 };
}
```

Reglas de validacion:
1. Formato fecha `YYYY-MM-DD`
2. Fecha real del calendario (no acepta 30 de febrero)
3. Descripcion no vacia
4. Categoria de la lista exacta
5. Importe positivo, solo ingreso O solo gasto
6. Categoria de ingreso no admite gastos y viceversa

El truco de `new Date(Date.UTC(anio, mes, 0))`:
- El dia 0 del mes siguiente = ultimo dia del mes actual
- Febrero 2024 → `new Date(Date.UTC(2024, 2, 0))` → 29 (bisiesto)

### CHECKPOINT 4

```bash
node -e "
const s = require('./src/services/movimientos.service');
// Aun no exportamos validar, pero si el archivo carga sin errores es suficiente
console.log('Servicio carga OK');
"
```

---

## Fase 5 · Servicio: funciones publicas (API del servicio)

Anadir al final de `movimientos.service.js`:

### 5.1 `inicializar()`

```js
function inicializar() {
  fs.mkdirSync(path.dirname(RUTA), { recursive: true });
  if (!fs.existsSync(RUTA)) fs.writeFileSync(RUTA, COLUMNAS.join(',') + '\n', 'utf-8');
  return RUTA;
}
```

Crea `data/` y el CSV con cabeceras si no existen. Se llama una vez al arrancar.

### 5.2 `listar()`

```js
function listar(mes) {
  if (mes && !/^\d{4}-\d{2}$/.test(mes)) throw error('mes debe tener formato YYYY-MM');

  const movimientos = calcularBalances(leerCsv());
  return mes ? movimientos.filter(m => m.mes === mes) : movimientos;
}
```

### 5.3 `crear()`

```js
function crear(datos) {
  const nuevo = validar(datos);

  escribirCsv(calcularBalances([...leerCsv(), nuevo]));
  return nuevo;
}
```

Detalle importante: `calcularBalances` muta los objetos del array. `nuevo` es uno de esos objetos, asi que al terminar ya tiene su `.balance` correcto. No hace falta buscarlo en el array.

### 5.4 Exportar

```js
module.exports = { inicializar, listar, crear };
```

### CHECKPOINT 5

```bash
node -e "
const s = require('./src/services/movimientos.service');
console.log('Ruta CSV:', s.inicializar());
console.log('Movimientos:', s.listar());
const nuevo = s.crear({fecha:'2026-08-01', descripcion:'Test', categoria:'Vivienda', gastos:100});
console.log('Creado:', nuevo);
console.log('Total:', s.listar().length);
"
```

Resultado esperado:
```
Ruta CSV: .../data/movimientos.csv
Movimientos: []
Creado: { fecha: '2026-08-01', mes: '2026-08', descripcion: 'Test', categoria: 'Vivienda', ingresos: 0, gastos: 100, balance: -100 }
Total: 1
```

> Borra `data/movimientos.csv` antes si tenia datos del checkpoint anterior.

---

## Fase 6 · Controller y routes

### 6.1 Crear `src/controllers/movimientos.controller.js`

```js
const servicio = require('../services/movimientos.service');

function listar(req, res, next) {
  try {
    res.json(servicio.listar(req.query.mes));
  } catch (e) {
    next(e);
  }
}

function crear(req, res, next) {
  try {
    res.status(201).json(servicio.crear(req.body));
  } catch (e) {
    next(e);
  }
}

module.exports = { listar, crear };
```

Patron:
- `try/catch` en cada funcion
- Exito → responder con JSON
- Error → `next(e)` lo envia al middleware de errores global

### 6.2 Crear `src/routes/movimientos.routes.js`

```js
const express = require('express');
const { listar, crear } = require('../controllers/movimientos.controller');

const router = express.Router();

router.get('/', listar);
router.post('/', crear);

module.exports = router;
```

### CHECKPOINT 6

Aun no estan conectados al servidor. Solo verifica que cargan sin errores:

```bash
node -e "require('./src/routes/movimientos.routes'); console.log('Routes OK');"
```

---

## Fase 7 · Conectar todo en `index.js`

### 7.1 Reemplazar `src/index.js` completo

```js
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const movimientos = require('./routes/movimientos.routes');
const { inicializar } = require('./services/movimientos.service');
const { CATEGORIAS, CATEGORIAS_INGRESO } = require('./constants/categorias');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// --- Rutas ---

app.use('/api/movimientos', movimientos);

app.get('/api/categorias', (req, res) =>
  res.json(
    CATEGORIAS.map((nombre) => ({
      nombre,
      tipo: CATEGORIAS_INGRESO.includes(nombre) ? 'INGRESO' : 'GASTO'
    }))
  )
);

// --- Manejo de errores ---

// 404 para rutas no definidas
app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

// Errores: si tiene .status es un error controlado (400), si no es un 500
app.use((err, req, res, next) => {
  if (err.status) return res.status(err.status).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

// --- Arranque ---

console.log(`[csv] ${inicializar()}`);
app.listen(PORT, () => console.log(`Servidor escuchando en el puerto ${PORT}`));
```

Orden critico:
1. `app.use(cors())` y `app.use(express.json())` — antes de cualquier ruta
2. Rutas de la API
3. Middleware 404 — despues de las rutas (atrapa todo lo que no macheo)
4. Middleware de errores — al final, DEBE tener 4 parametros `(err, req, res, next)`
5. `inicializar()` y `listen()` al final

### CHECKPOINT 7 — Probar el backend completo

```bash
npm run dev
```

En otra terminal, ejecutar estos curl uno a uno:

```bash
# 1. Servidor arranca
curl http://localhost:3000/ping
# Esperado: 404 (ya no existe /ping, lo reemplazamos)

# 2. Categorias
curl http://localhost:3000/api/categorias
# Esperado: array de objetos {nombre, tipo}

# 3. GET movimientos (vacio)
curl http://localhost:3000/api/movimientos
# Esperado: []

# 4. POST - crear un gasto
curl -X POST http://localhost:3000/api/movimientos \
  -H "Content-Type: application/json" \
  -d '{"fecha":"2026-08-01","descripcion":"Alquiler","categoria":"Vivienda","gastos":800}'
# Esperado: 201 con el movimiento creado, balance -800

# 5. POST - crear un ingreso
curl -X POST http://localhost:3000/api/movimientos \
  -H "Content-Type: application/json" \
  -d '{"fecha":"2026-08-01","descripcion":"Sueldo agosto","categoria":"Nomina","ingresos":1500}'
# Esperado: 201 con balance 700

# 6. GET con filtro de mes
curl "http://localhost:3000/api/movimientos?mes=2026-08"
# Esperado: 2 movimientos

# 7. Validacion - fecha imposible
curl -X POST http://localhost:3000/api/movimientos \
  -H "Content-Type: application/json" \
  -d '{"fecha":"2026-02-30","descripcion":"x","categoria":"Vivienda","gastos":1}'
# Esperado: 400 "la fecha 2026-02-30 no existe en el calendario"

# 8. Validacion - gasto en categoria de ingreso
curl -X POST http://localhost:3000/api/movimientos \
  -H "Content-Type: application/json" \
  -d '{"fecha":"2026-08-01","descripcion":"x","categoria":"Nomina","gastos":100}'
# Esperado: 400 "Nomina es categoria de ingreso"

# 9. Validacion - ambos importes
curl -X POST http://localhost:3000/api/movimientos \
  -H "Content-Type: application/json" \
  -d '{"fecha":"2026-08-01","descripcion":"x","categoria":"Vivienda","ingresos":100,"gastos":50}'
# Esperado: 400 "un movimiento es ingreso o gasto, no ambos"

# 10. Ruta inexistente
curl http://localhost:3000/api/algo
# Esperado: 404 "Ruta no encontrada"
```

Si los 10 pasan, el backend esta completo. Borra `data/movimientos.csv` para empezar limpio con el frontend.

---


## frontend

- Instalacion de Vite + React + TypeScript. Deberemos seleccionar las opciones que nos interesen, en este caso React y TypeScript.

```bash
npm create vite@latest .
```

### Configuracion de eslint y prettier

```bash
npm install -D @eslint/js eslint eslint-config-prettier eslint-plugin-react-hooks eslint-plugin-react-refresh eslint-plugin-simple-import-sort globals typescript typescript-eslint prettier
```

---

```js
// eslint.config.js
import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import prettier from "eslint-config-prettier";

export default tseslint.config(
  { ignores: ["dist", "node_modules", "coverage", "build"] },

  js.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,

  {
    files: ["**/*.{ts,tsx}"],
    plugins: { "react-hooks": reactHooks, "react-refresh": reactRefresh },
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: globals.browser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],

      eqeqeq: ["error", "always"],
      "no-var": "error",
      "prefer-const": "error",
      "no-console": ["warn", { allow: ["warn", "error"] }],

      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/no-floating-promises": "error",
    },
  },

  { files: ["**/*.{js,mjs}"], extends: [tseslint.configs.disableTypeChecked] },

  // Archivos CommonJS del propio repo (configs de herramientas): module/require son globales de Node
  {
    files: ["**/*.cjs"],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: {
      sourceType: "commonjs",
      globals: globals.node,
    },
  },

  prettier,
);
```

---

- Creamos el archivos prettier.config.cjs en la raiz del proyecto con el siguiente contenido:

```js
// prettier.config.cjs
/** @type {import('prettier').Config} */
module.exports = {
  semi: false,
  singleQuote: true,
  trailingComma: 'all',
  printWidth: 100,
  tabWidth: 2,
  arrowParens: 'always',
  endOfLine: 'lf',
}

```


```json
 "scripts": {
    "dev": "vite", 
    "format": "prettier --write .",                 👈
    "format:check": "prettier --check .",           👈
    "build": "tsc -b && vite build",
    "lint": "eslint \"src/**/*/*.{ts,tsx,js,jsx}\"",
    "preview": "vite preview"                       👈
  },
```

- las comprobaciones de eslint y prettier se pueden ejecutar con los siguientes comandos:

```bash
npm run lint
npm run format:check
```

---

## Creación de estructura de carpetas y archivos

```
📂 frontend/
├── public/             🌍
├── src/                💻
├── .env                🔐
├── .env.example        📋
├── .gitignore          🙈
├── eslint.config.js    🧹
├── index.html          🌐
├── package-lock.json   🔒
├── package.json        📦
├── prettier.config.cjs ✨
├── tsconfig.app.json   ⚙️
├── tsconfig.json       🔷
├── tsconfig.node.json  ⚙️
└── vite.config.ts      ⚡
README.md               📖
```

### Limpieza de archivos y dependencias innecesarias

- 