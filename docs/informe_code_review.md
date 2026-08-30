# Informe de revisión de calidad — Finapp

## Índice

1. [Alcance](#1-alcance)
2. [Estado general](#2-estado-general)
3. [Hallazgos](#3-hallazgos)
4. [Visita guiada a lo complejo](#4-visita-guiada-a-lo-complejo)
5. [Refactors propuestos](#5-refactors-propuestos)
6. [Bien resuelto](#6-bien-resuelto)
7. [No revisado](#7-no-revisado)
8. [Checklist de tickets](#8-checklist-de-tickets)

---

## 1. Alcance

Revisión completa y de solo lectura del proyecto **Finapp** (control de ingresos y
gastos personales, sin base de datos externa): backend Node.js + Express con
persistencia en CSV, frontend React + TypeScript + Vite. Se ha revisado el
**estado real en disco** en el momento de la revisión (30/08/2026), incluyendo los
cambios sin commitear que aparecían en `git status`:

- `backend/main.js` (una línea en blanco añadida, sin efecto funcional)
- `backend/data/movimientos.csv` (dos filas nuevas de datos)
- `frontend/src/contexto/MovimientosContext.tsx`, `hooks/useDatos.ts`,
  `paginas/Movimientos.tsx`, `paginas/NuevoMovimiento.tsx`, `paginas/Panel.tsx`
  (introducción del patrón de recarga "silenciosa" tras crear/editar/eliminar)

Se han leído íntegros todos los ficheros de `backend/` (`main.js`, `src/*.js`,
`test/*.js`) y todos los de `frontend/src/` (componentes, páginas, contexto,
hooks, lib, api). También se han revisado `package.json` de ambos lados,
`.env` / `.env.example`, `.gitignore`, `README.md` y `docs/guia.md`.

El proyecto es pequeño (348 líneas de backend, 926 de frontend), así que se ha
cubierto el 100% del código de aplicación. Lo que ha quedado fuera se detalla en
la sección [7](#7-no-revisado).

---

## 2. Estado general

El proyecto está sano para su tamaño: es legible, sigue una convención de
nombres en castellano coherente en los dos lados, y el backend valida entradas
con cuidado (fechas de calendario reales, importes en céntimos para evitar
errores de coma flotante, escritura atómica del CSV vía fichero temporal +
`rename`). El frontend tiene una separación de responsabilidades razonable
para su tamaño: contexto para el estado remoto, hooks pequeños para
composición, componentes de presentación sin lógica de negocio propia. El
riesgo principal no está en el código de aplicación en sí, sino en dos
decisiones de arquitectura que no escalan bien si el proyecto crece un poco
más: usar un fichero versionado en git como base de datos de producción, y
concentrar en un único módulo backend tanto el detalle de persistencia CSV
como las reglas de negocio. Hay también varias piezas de configuración
(`package.json` del backend, `.env.example`, `README.md`) que se han
desincronizado del código real y que van a confundir a la próxima persona que
intente arrancar el proyecto desde cero.

---

## 3. Hallazgos

Ordenados de mayor a menor coste para quien toque el código después.

### Alto

**H1 — Los datos financieros reales del usuario están versionados en git**
`backend/data/movimientos.csv` (todo el fichero); no está en `.gitignore`.

El CSV que la aplicación usa como base de datos en tiempo de ejecución es el
mismo fichero que está trackeado por git. `git status` de esta misma sesión lo
confirma: usar la app (crear un movimiento) genera directamente un diff en el
repositorio, con datos reales (nómina, hipoteca, compras concretas).

**Qué le cuesta a quien venga después**: el historial de git termina
conteniendo el histórico financiero completo de una persona real, sin forma de
purgarlo sin reescribir el historial. No hay manera de tener un dataset de
pruebas limpio sin arriesgarse a pisar datos reales, y un `git push` a un
remoto compartido (o público) expone esos datos. Además acopla el
"desplegar/clonar el proyecto" a "heredar el estado financiero de quien lo usó
antes".

**Dirección**: sacar `backend/data/movimientos.csv` del control de versiones
(añadirlo a `.gitignore`, dejar solo un `movimientos.csv.example` o dejar que
`inicializar()` cree el fichero vacío como ya hace), y purgar el fichero real
del historial si el repositorio ya se ha compartido.

---

**H2 — `backend/src/movimientos.js` mezcla persistencia, validación de
negocio y cálculo financiero en un único fichero sin ninguna costura entre
ellos**
`backend/src/movimientos.js:18-95` (parseo/escape/lectura/escritura CSV),
`:107-140` (`validar`, reglas de negocio), `:144-153` (`calcularBalances`,
regla financiera), `:157-196` (`listar`/`crear`/`actualizar`/`eliminar`).

Es el fichero más denso del backend y el único punto por el que pasa
cualquier movimiento. En él conviven cuatro razones de cambio distintas: el
formato del CSV (comillas, BOM, separadores), las reglas de qué es un
movimiento válido, la fórmula de cálculo del balance acumulado, y la
orquestación CRUD. No hay una interfaz entre "cómo se guarda" y "qué reglas
tiene un movimiento": `crear()` y `actualizar()` llaman directamente a
`leerCsv()`/`escribirCsv()`.

**Qué le cuesta a quien venga después**: cualquier cambio de formato de
almacenamiento (por ejemplo, migrar de CSV a SQLite cuando el CSV empiece a
pesar) obliga a tocar a mano el mismo fichero que contiene la lógica de
validación y de balances, con el riesgo real de romper una regla de negocio
mientras se cambia solo el almacenamiento (y viceversa). Hoy solo hay dos
tests (`categorias.test.js`), así que ese riesgo no está cubierto por pruebas
automáticas.

**Dirección**: separar en dos módulos con una costura clara: uno de
persistencia CSV (parseo, escape, lectura, escritura atómica) que exponga una
interfaz agnóstica del dominio (`leer()`/`escribir(filas)`), y otro de reglas
de negocio (validación, cálculo de balance, orquestación) que dependa de esa
interfaz sin conocer el formato CSV.

### Medio

**H3 — `backend/package.json` declara como dependencias directas ~60
paquetes que en realidad son dependencias transitivas de Express**
`backend/package.json` (bloque `dependencies`).

Junto a `express`, `cors` y `dotenv` (los tres únicos paquetes que
`backend/main.js` importa realmente), el `package.json` lista decenas de
paquetes internos de Express (`accepts`, `bytes`, `call-bind-apply-helpers`,
`content-disposition`, `ee-first`, `mime-db`, `qs`, `send`, `side-channel*`,
`statuses`, `wrappy`…) como si fueran dependencias propias del proyecto.

**Qué le cuesta a quien venga después**: cualquier `npm install`, `npm audit`
o revisión de dependencias tiene que abrirse paso entre ~60 entradas que no
dicen nada sobre lo que el proyecto realmente usa, y una persona nueva no
puede saber de un vistazo qué librerías decide realmente el equipo frente a
las que arrastra Express. Si alguna de esas transitivas se actualiza a mano
en el futuro (porque aparece en el `package.json`), puede desincronizarse de
la versión que Express espera internamente.

**Dirección**: regenerar `dependencies` dejando solo lo que el código importa
de verdad (`express`, `cors`, `dotenv`) y dejar que npm resuelva el resto como
transitivas.

---

**H4 — `backend/.env.example` no coincide con la variable que el código lee
de verdad**
`backend/.env.example` (define `RUTA_MOVIMIENTOS`) vs.
`backend/src/movimientos.js:5` (`const RUTA = process.env.MOVIMIENTOS_CSV`).

`.env.example` documenta `PORT` y `RUTA_MOVIMIENTOS`; el código nunca lee
`RUTA_MOVIMIENTOS`, lee `MOVIMIENTOS_CSV` (que sí está en el `.env` real, no
versionado).

**Qué le cuesta a quien venga después**: quien clone el proyecto y copie
`.env.example` a `.env` siguiendo la convención habitual arranca con
`MOVIMIENTOS_CSV` indefinida; `inicializar()` revienta al intentar
`fs.mkdirSync(path.dirname(undefined))`. Es justo el escenario que
`.env.example` está para evitar.

**Dirección**: sincronizar `.env.example` con las variables que el código
lee realmente (`PORT`, `MOVIMIENTOS_CSV`).

---

**H5 — "tono" y "tipo" de estado visual son `string` suelto en seis
ficheros del frontend, sin un tipo con nombre**
`frontend/src/componentes/Estado.tsx:3-9` (`tipo: string`),
`frontend/src/componentes/Tarjeta.tsx:6` (`tono?: string`),
`frontend/src/componentes/LineaSaldo.tsx:9-12` (`tono?: string | null`),
`frontend/src/hooks/useTitulo.ts:6` (`tono?: string | null`), y los
consumidores en `Panel.tsx`, `Movimientos.tsx`, `NuevoMovimiento.tsx` que les
pasan literalmente `'positivo'`, `'negativo'`, `'cargando'`, `'error'`,
`'vacio'`.

Estos valores forman en la práctica un enum cerrado (dos o tres estados por
concepto), pero están tipados como `string` genérico en cada punto en vez de
un tipo unión compartido.

**Qué le cuesta a quien venga después**: un typo como `tipo="errro"` o
`tono="positvo"` compila sin ningún aviso de TypeScript; el fallo solo se ve
en producción como un estilo CSS que no aplica o un `role` de accesibilidad
incorrecto (`Estado.tsx` decide `role="alert"` solo si `tipo === 'error'`
exactamente).

**Dirección**: definir tipos unión con nombre (p. ej. `Tono = 'positivo' |
'negativo' | 'neutro'`, `TipoEstado = 'cargando' | 'error' | 'vacio'`) en un
sitio compartido (junto a `Movimiento`/`Resumen` en `lib/resumen.ts`, o un
fichero de tipos nuevo) y usarlos en los seis puntos.

---

**H6 — El mapeo tono→color está duplicado con dos fuentes de verdad
distintas, y ya no son técnicamente lo mismo**
`frontend/src/componentes/LineaSaldo.tsx:4-7` (`positivo: 'var(--ingreso)',
negativo: 'var(--gasto)'`) vs. `frontend/src/hooks/useTitulo.ts:4`
(`positivo: '#2f6b4f', negativo: '#a33b2a'`, hoy coincide por copia manual con
las variables CSS de `estilos.css:8-9`).

Dos ficheros resuelven el mismo problema de forma distinta: uno delega en la
variable CSS (`var(--ingreso)`), el otro copia el valor hexadecimal a mano.

**Qué le cuesta a quien venga después**: si se cambia el color de "positivo"
en `estilos.css` (algo tan trivial como un ajuste de paleta), `LineaSaldo`
lo sigue automáticamente y la cabecera de `useTitulo` se queda con un color
obsoleto sin que nada avise del desajuste — solo se nota mirando la UI.

**Dirección**: una sola fuente de verdad para el color de cada tono (leer la
variable CSS también desde `useTitulo`, o centralizar el mapeo tono→color en
un único módulo JS del que beban ambos).

---

**H7 — `cargar()` traga sus propios errores; las escrituras no se enteran
si la recarga posterior falla**
`frontend/src/contexto/MovimientosContext.tsx:36-49` (`cargar`, catch interno
que solo hace `setError(...)`, nunca relanza) y `:56-69`
(`anadir`/`actualizar`/`eliminar`, que hacen `await cargar(true)` sin mirar el
resultado).

`cargar()` nunca propaga un fallo de red hacia quien la llama, solo actualiza
el estado `error` del contexto. Como `anadir`/`actualizar`/`eliminar` esperan
esa promesa sin comprobar nada, siempre "tienen éxito" a ojos de
`useAccion.ejecutar()`, aunque la recarga posterior a la escritura haya
fallado.

**Qué le cuesta a quien venga después**: en `NuevoMovimiento.tsx:51-57`, si el
POST/PUT triunfa pero la recarga que sigue falla, `enviar()` igualmente
navega fuera del formulario (`ok` es `true`) dejando detrás un banner de error
global. Alguien depurando "¿por qué se navega si hay un error visible?" tiene
que rastrear dos ficheros para entender que el error y la navegación son
independientes por diseño implícito, no documentado.

**Dirección**: decidir explícitamente el comportamiento deseado (por ejemplo,
que `cargar()` exponga si falló, o documentar en el propio código por qué el
éxito de la escritura no depende del éxito de la recarga) en vez de dejarlo
como efecto colateral de que `cargar` nunca relanza.

### Bajo

**H8 — `useTitulo` está acoplado a una clase CSS de otro componente sin
ningún contrato explícito**
`frontend/src/hooks/useTitulo.ts:14-27` (`document.querySelector('.cabecera')`)
frente a `frontend/src/componentes/Layout.tsx:8` (`<header className="cabecera">`).

El hook sale del árbol de React y busca en el DOM global un elemento con la
clase `.cabecera` para teñirle el fondo según el tono de la página.

**Qué le cuesta a quien venga después**: nada en el nombre del hook, en su
tipo o en `Layout.tsx` indica esta dependencia cruzada. Un renombrado
rutinario de la clase CSS en `Layout.tsx` no rompe nada de forma visible (el
`querySelector` simplemente no encuentra nada y no hace nada), así que el
fallo es silencioso: la cabecera deja de cambiar de color y nadie recibe un
aviso.

**Dirección**: pasar la referencia explícitamente (ref compartida, prop, o
que `Layout` lea el tono desde un contexto/estado en vez de que un hook ajeno
busque su clase por nombre).

---

**H9 — `README.md` describe una estructura de carpetas que no existe**
`README.md` (sección "Estructura del proyecto" y comandos de arranque:
`cd backend/finanzas-api`).

El README documenta `backend/finanzas-api/` como carpeta del backend; la
carpeta real es `backend/` a secas (`backend/main.js`, `backend/src/`).

**Qué le cuesta a quien venga después**: seguir el README al pie de la letra
para poner en marcha el proyecto falla en el primer `cd`.

**Dirección**: actualizar las rutas del README a la estructura real
(`backend/`, no `backend/finanzas-api/`).

---

## 4. Visita guiada a lo complejo

### 4.1 Parser CSV y escritura atómica — `backend/src/movimientos.js:18-53, 63-95`

**Qué hace**: convierte el texto plano del fichero CSV en filas de campos, y
en el sentido contrario, convierte los movimientos en texto CSV y lo guarda
en disco sin arriesgarse a dejar el fichero a medias.

**Por qué existe**: un `split(',')` ingenuo rompería en cuanto una
descripción contuviera una coma (`"Compra semanal, Mercadona"`), así que hace
falta un parser que entienda comillas. Y escribir directamente sobre
`movimientos.csv` deja el fichero corrupto si el proceso muere a mitad de la
escritura.

**Cómo funciona**: `parsearCsv` recorre el texto carácter a carácter con una
máquina de estados de dos modos (dentro/fuera de comillas); dentro de
comillas, `""` se interpreta como una comilla literal escapada. `escribirCsv`
nunca escribe sobre el fichero final directamente: escribe en
`movimientos.csv.tmp` y solo cuando esa escritura ha terminado hace
`renameSync` al nombre real (un `rename` en el mismo sistema de ficheros es
atómico, así que nunca hay un estado intermedio visible).

**Complejidad esencial vs. accidental**: el parseo carácter a carácter con
comillas es complejidad esencial — es lo mínimo necesario para un CSV
correcto (no hay forma más simple de manejar comas dentro de campos citados).
La escritura vía fichero temporal + rename también es esencial: es la técnica
estándar para escritura atómica sin base de datos. No hay complejidad
accidental relevante aquí; es denso porque el problema lo es.

**Qué hay que saber para tocarlo sin romperlo**: el invariante es que
`entreComillas` solo cambia de estado al encontrar una comilla fuera de un
escape (`""`); tocar el orden de los `if`/`else if` en el bucle rompe el
manejo de comillas escapadas. Y en `escribirCsv`, el orden
escribir-.tmp-luego-rename no es opcional: invertirlo (o quitar el paso
intermedio) reintroduce el riesgo de corrupción que el patrón existe para
evitar.

---

### 4.2 Cálculo de balances con aritmética en céntimos — `backend/src/movimientos.js:99-153`

**Qué hace**: valida que un movimiento tenga fecha real, categoría conocida e
importe positivo, y calcula el saldo acumulado de todos los movimientos
ordenados por fecha.

**Por qué existe**: sumar cantidades de dinero como números de coma flotante
en JavaScript produce errores de redondeo (`0.1 + 0.2 !== 0.3`); el balance
acumulado de una app financiera no puede permitirse esos errores, por
pequeños que sean.

**Cómo funciona**: `calcularBalances` ordena los movimientos por fecha
(comparación de cadenas `YYYY-MM-DD`, que ordena correctamente sin parsear
fechas), y acumula ingresos y gastos convertidos a céntimos enteros
(`Math.round(x * 100)`) antes de sumarlos, dividiendo por 100 solo al final
de cada paso. `validar()` aplica la misma técnica al importe de entrada antes
de guardarlo.

**Complejidad esencial vs. accidental**: la aritmética en céntimos es
complejidad esencial — es el precio de trabajar con dinero en un lenguaje sin
tipo decimal nativo. Lo que sí es accidental es que esta técnica esté
duplicada sin comentario en tres sitios distintos del proyecto (aquí, y de
forma equivalente en `frontend/src/lib/resumen.ts:26-27`): cada implementación
es correcta por separado, pero nada documenta que sea *el mismo patrón* y que
debe mantenerse igual en los tres sitios si algún día cambia.

**Qué hay que saber para tocarlo sin romperlo**: el balance siempre se
recalcula desde cero a partir de todos los movimientos ordenados — nunca se
confía en el valor `balance` guardado en el CSV (se descarta al leer,
`balance: 0` en `leerCsv`). Cualquier cambio que intente "optimizar" evitando
recalcular todo el histórico rompe esa garantía si se inserta un movimiento
con fecha pasada.

---

### 4.3 Formulario dual crear/editar con `react-hook-form` — `frontend/src/paginas/NuevoMovimiento.tsx`

**Qué hace**: una única página sirve tanto para anotar un movimiento nuevo
como para editar uno existente, según si la URL trae un `:id`.

**Por qué existe**: crear y editar comparten el mismo formulario (mismos
campos, misma validación), así que separarlos en dos páginas duplicaría todo
el JSX y las reglas de validación.

**Cómo funciona**: `modoEdicion` se deriva de si `useParams()` trae `id`.
Si lo trae, busca el movimiento correspondiente en la lista ya cargada en el
contexto (`movimientos.find(...)`) y, en un `useEffect` que depende de ese
movimiento, rellena el formulario con `reset()`. Al enviar, `enviar()` decide
entre `actualizar(id, datos)` o `anadir(datos)` según `modoEdicion`, y solo
navega fuera si `ejecutar()` (de `useAccion`) confirma éxito.

**Complejidad esencial vs. accidental**: compartir el formulario entre alta y
edición es una decisión razonable y la complejidad de coordinarlo (esperar a
que cargue la lista, encontrar el movimiento, rellenar valores por defecto)
es esencial al problema. Lo accidental es que el "éxito" que decide si se
navega fuera del formulario (véase **H7**) no distingue entre "la escritura
falló" y "la escritura fue bien pero la recarga posterior falló": ese matiz
no es evidente leyendo solo este fichero.

**Qué hay que saber para tocarlo sin romperlo**: si `id` no corresponde a
ningún movimiento cargado (o no es un entero positivo), la página debe
mostrar el estado de error dedicado (línea 82) en vez de renderizar un
formulario vacío con apariencia de "nuevo movimiento" — ese chequeo depende
de que `movimientos` ya esté cargado (`cargando` se comprueba antes en el
código), así que reordenar esas comprobaciones puede hacer que, durante un
instante, se muestre el formulario de edición sin datos.

---

### 4.4 Gráfico de saldo en SVG a mano — `frontend/src/componentes/LineaSaldo.tsx`

**Qué hace**: dibuja una línea en escalón que muestra la evolución del saldo
acumulado a lo largo de los movimientos, sin usar ninguna librería de
gráficos.

**Por qué existe**: es un único gráfico simple (una serie, sin ejes ni
interactividad), así que traer una librería de charts para esto sería
sobreingeniería — la ruta SVG a mano es proporcional al problema.

**Cómo funciona**: normaliza los saldos a un `viewBox` fijo de 100×34
unidades. `posY` invierte el eje (SVG crece hacia abajo) y escala el saldo al
rango `[mínimo, máximo]` observado; `posX` reparte los puntos uniformemente
en el ancho. El `camino` no une los puntos con una línea recta simple: por
cada punto añade dos segmentos (`L x_i y_{i-1}` seguido de `L x_i y_i`), lo
que produce el efecto de escalón (el salto de saldo se ve como un escalón
vertical en la fecha exacta del movimiento, no como una pendiente).

**Complejidad esencial vs. accidental**: la normalización de coordenadas a un
`viewBox` fijo y la inversión del eje Y son esenciales — es como funciona
SVG. La forma de "escalón" (los dos segmentos por punto) es una decisión de
diseño válida pero no explicada en ningún sitio: alguien leyendo el bucle por
primera vez puede pensar que es un error (¿por qué dos `L` por punto?) en vez
de una elección deliberada.

**Qué hay que saber para tocarlo sin romperlo**: con menos de 2 movimientos
la función devuelve `null` (línea 15) porque no hay nada que dibujar — un
cambio que quite ese guard temprano rompe con `rango = 0` división por cero
si `saldos.length === 1`. El `rango || 1` (línea 23) es la guarda para el
caso de saldo constante (todos los puntos iguales), no un valor arbitrario.

---

### 4.5 Recarga "silenciosa" tras escribir — `frontend/src/contexto/MovimientosContext.tsx` + `hooks/useDatos.ts` + `hooks/useAccion.ts`

**Qué hace**: después de crear, editar o eliminar un movimiento, la lista
completa se vuelve a pedir al servidor, pero sin mostrar la pantalla de
"Cargando…" que sí se ve en la carga inicial.

**Por qué existe**: como no hay base de datos con soporte de actualización
incremental, la única forma de tener datos frescos (saldo recalculado
incluido) tras escribir es volver a pedir todo. Pero repintar toda la página
con un estado de carga tras cada clic sería una experiencia peor que
simplemente refrescar los datos por debajo mientras el usuario ya ve el
resultado de su acción.

**Cómo funciona**: `cargar(silenciosa)` solo activa el flag `cargando` (y por
tanto la pantalla completa de carga) cuando `silenciosa` es `false` (la carga
inicial, disparada por el único `useEffect` del proveedor). `anadir`,
`actualizar` y `eliminar` llaman a su operación de escritura y después a
`cargar(true)`. `useAccion.ejecutar()` es quien controla el estado de
"pendiente" específico de cada acción (por ejemplo, qué fila concreta se está
eliminando) de forma independiente del estado global de carga del contexto.

**Complejidad esencial vs. accidental**: separar "carga inicial visible" de
"recarga en segundo plano" es una necesidad real de UX con un modelo tan
simple de datos (no hay caché ni invalidación selectiva). Lo accidental es
que el mecanismo de propagación de errores entre estas tres piezas
(`cargar` → contexto → `useAccion` → página) no es uniforme: `cargar()` nunca
lanza, así que un fallo en la recarga silenciosa solo es visible a través del
estado `error` del contexto, mientras que un fallo en la propia escritura
(POST/PUT/DELETE) sí llega hasta `useAccion` como excepción. Dos rutas de
error distintas para "algo falló al guardar", sin que el código lo señale
explícitamente (relacionado con **H7**).

**Qué hay que saber para tocarlo sin romperlo**: si se añade una nueva
operación de escritura, hay que decidir a propósito si su recarga debe ser
`cargar(true)` (silenciosa, patrón actual) o `cargar()` (con pantalla de
carga) — no hay una regla escrita, solo el precedente de las tres funciones
existentes.

---

## 5. Refactors propuestos

Ordenados por relación valor/riesgo (de mejor a peor). Independiente = se
puede hacer solo, sin arrastrar los demás.

1. **Sincronizar `.env.example` con `MOVIMIENTOS_CSV`** (arregla H4).
   Alcance: 1 fichero (`backend/.env.example`). Riesgo: ninguno, es
   documentación de configuración. **Independiente.**

2. **Sacar `backend/data/movimientos.csv` del control de versiones**
   (arregla H1). Alcance: `.gitignore` + un `git rm --cached` del fichero
   (conservando el fichero en disco); opcionalmente añadir un
   `movimientos.csv.example` vacío con solo cabeceras. Riesgo: bajo si se
   hace con cuidado de no borrar el fichero físico; si el repositorio ya se
   ha compartido, purgar el historial es una operación aparte y más
   delicada. **Independiente**, pero conviene hacerlo cuanto antes.

3. **Depurar `backend/package.json`** (arregla H3). Alcance: 1 fichero;
   requiere reinstalar `node_modules` y comprobar que `npm test`/`npm start`
   siguen funcionando igual (deberían, porque las transitivas se siguen
   resolviendo solas). Riesgo: bajo. **Independiente.**

4. **Actualizar rutas del README** (arregla H9). Alcance: 1 fichero. Riesgo:
   ninguno. **Independiente.**

5. **Centralizar los tipos `Tono`/`TipoEstado`** (arregla H5, facilita H6).
   Alcance: definir los tipos en `lib/resumen.ts` (o un fichero de tipos
   nuevo) y actualizar las firmas de `Estado`, `Tarjeta`, `LineaSaldo`,
   `useTitulo` y sus llamadores (unos 6-7 ficheros, cambio mecánico de
   `string` a la unión). Riesgo: bajo, TypeScript señala cualquier valor que
   no encaje en el nuevo tipo durante la migración. **Facilita** el
   refactor 6 pero no lo requiere.

6. **Unificar el mapeo tono→color** (arregla H6). Alcance:
   `LineaSaldo.tsx` y `useTitulo.ts`, más decidir dónde vive la fuente única
   (leer la variable CSS computada en tiempo de ejecución, o un módulo JS
   compartido). Riesgo: bajo-medio; requiere comprobar visualmente que
   ambos sitios pintan igual tras el cambio.

7. **Separar persistencia CSV de reglas de negocio en el backend**
   (arregla H2). Alcance: dividir `backend/src/movimientos.js` en un módulo
   de almacenamiento (parseo/escape/lectura/escritura) y otro de dominio
   (validación, balances, CRUD), manteniendo `movimientos.routes.js` sin
   cambios si la interfaz pública (`inicializar`, `listar`, `crear`,
   `actualizar`, `eliminar`) se conserva. Riesgo: medio — es el módulo con
   más lógica del backend y solo hay dos tests que lo cubran
   indirectamente; conviene ampliar `backend/test/` antes o durante el
   refactor para no perder cobertura de las reglas de validación.
   **Arrastra** el refactor 8 si se decide aprovechar el corte para migrar
   de almacenamiento.

8. **(Opcional, no derivado de un hallazgo concreto) Explicar por escrito
   la decisión de recarga silenciosa** — un comentario breve en
   `MovimientosContext.tsx` o un README del módulo que documente cuándo usar
   `cargar()` con y sin `silenciosa`, y qué pasa si la recarga falla tras una
   escritura exitosa (relacionado con H7). Alcance: comentarios/documentación,
   sin tocar lógica. Riesgo: ninguno.

---

## 6. Bien resuelto

- **Vocabulario consistente entre frontend y backend.** Los campos de un
  movimiento (`id`, `fecha`, `mes`, `descripcion`, `categoria`, `ingresos`,
  `gastos`, `balance`) se llaman exactamente igual en el CSV, en las
  respuestas del backend y en el tipo `Movimiento` del frontend. No hay
  traducción mental de un lado a otro, y no se ha detectado ninguna
  divergencia real entre ambos modelos.
- **Escritura atómica del CSV** (`escribirCsv`, fichero temporal + rename).
  Es la técnica correcta para no correr riesgo de corromper el único
  fichero de datos de la aplicación, y está aplicada de forma consistente
  en todas las operaciones de escritura.
- **Aritmética en céntimos para el dinero**, tanto en el cálculo de
  balances del backend como en el resumen del frontend: evita
  sistemáticamente los errores de redondeo de coma flotante en vez de
  dejarlos pasar y "casi no notarse".
- **Manejo de errores HTTP centralizado y consistente.** Todas las rutas
  usan el mismo patrón `try/catch` + `next(e)`, y el middleware final de
  `main.js` distingue errores controlados (`e.status`) de errores
  inesperados (500 + log), sin atajos por ruta.
- **Componentes de presentación realmente tontos.** `Tarjeta`, `Estado`,
  `FilaMovimiento`, `TablaMovimientos`, `LineaSaldo` no hacen peticiones ni
  gestionan estado propio de negocio; reciben datos ya resueltos y solo
  presentan. Esto hace que las páginas (`Panel`, `Movimientos`,
  `NuevoMovimiento`) sean el único sitio donde hay que mirar para entender
  el flujo de cada pantalla.
- **Validación de fechas de calendario real** (`backend/src/movimientos.js:113-117`,
  el truco de `new Date(Date.UTC(anio, mes, 0))` para obtener el último día
  del mes anterior) es una solución correcta y compacta a un problema que
  se suele resolver mal (aceptando fechas como "30 de febrero").

---

## 7. No revisado

- **`node_modules/`** de ambos lados: fuera de alcance por definición, no es
  código del proyecto.
- **`frontend/src/estilos.css`** (504 líneas): se ha revisado su cabecera
  para entender el sistema de tokens de color usado en H6, pero no se ha
  auditado el fichero completo — es CSS de presentación pura y el contrato
  de la skill excluye explícitamente cuestiones de estilo/formato.
  Igualmente he confirmado sus tokens de color contra el finding de la
  visita guiada.
- **Configuración de build/lint** (`vite.config.ts`, `eslint.config.js`,
  `tsconfig*.json`, `package-lock.json`): se ha confirmado su existencia y
  coherencia general con lo documentado en `docs/guia.md`, pero no se ha
  entrado en el detalle de cada regla; no es código de aplicación y no se
  ha detectado ningún síntoma que apuntase a un problema ahí.
  Reconocido: el `.claude/` y `.atl/` del repositorio son configuración de
  herramientas de IA, fuera del alcance de una revisión de código de
  aplicación.
  - `docs/guia.md`: es explícitamente un tutorial paso a paso de cómo se
  construyó el proyecto (con avisos propios de "esto está simplificado para
  la guía"), no documentación del estado actual — no se ha evaluado como si
  tuviera que reflejar el código real, solo se ha usado como referencia de
  contexto para algunos hallazgos.
- **Ausencia/cobertura de tests**: fuera de alcance según el contrato de
  esta revisión ("Falta de tests: es una conversación aparte, no un defecto
  estructural del código"). Se menciona en H2 y en el refactor 7 únicamente
  como factor de riesgo de un refactor concreto, no como hallazgo en sí
  mismo.

---

## 8. Checklist de tickets

- [ ] Sincronizar `backend/.env.example` con la variable real
      `MOVIMIENTOS_CSV` (quitar `RUTA_MOVIMIENTOS`) — H4
- [ ] Excluir `backend/data/movimientos.csv` de git (`.gitignore` +
      `git rm --cached`) y valorar purgar el historial si el repo ya se ha
      compartido — H1
- [ ] Limpiar `backend/package.json` dejando solo `express`, `cors`,
      `dotenv` como dependencias directas — H3
- [ ] Corregir en `README.md` la ruta del backend (`backend/`, no
      `backend/finanzas-api/`) — H9
- [ ] Definir tipos unión con nombre (`Tono`, `TipoEstado`) y sustituir los
      `string` sueltos en `Estado`, `Tarjeta`, `LineaSaldo`, `useTitulo` y
      sus llamadores — H5
- [ ] Unificar la fuente de verdad del color por tono entre
      `LineaSaldo.tsx` y `useTitulo.ts` — H6
- [ ] Decidir y documentar (o corregir) el comportamiento de
      `anadir`/`actualizar`/`eliminar` cuando la recarga silenciosa
      posterior falla — H7
- [ ] Sustituir el acceso por `querySelector('.cabecera')` en `useTitulo`
      por una referencia explícita al elemento (ref/contexto) — H8
- [ ] Separar en `backend/src/movimientos.js` la persistencia CSV de las
      reglas de negocio y balances, ampliando tests antes/durante el
      corte — H2
