const fs = require('fs');
const path = require('path');
const { CATEGORIAS, CATEGORIAS_INGRESO } = require('./categorias');

// Leemos de las variables de entorno la ruta del fichero CSV donde se guardan los movimientos
const RUTA = process.env.MOVIMIENTOS_CSV;
// Definimos las cabeceras de columna que tendrá el CSV, en el orden en que se escriben
const COLUMNAS = ['Id', 'Fecha', 'Mes', 'Descripción', 'Categoría', 'Ingresos', 'Gastos', 'Balance'];

// --- Errores ---

// Función que crea un error con un código de estado HTTP asociado; recibe el mensaje descriptivo y el código de estado, con 400 por defecto
function error(mensaje, status = 400) {
  // Creamos el objeto de error estándar de JavaScript con el mensaje recibido
  const e = new Error(mensaje);
  // Adjuntamos el código de estado HTTP al error para que lo use quien lo capture
  e.status = status;
  // Devolvemos el error ya preparado, sin lanzarlo, para que quien llama decida cuándo lanzarlo
  return e;
}

// --- CSV ---

// Función que interpreta un texto en formato CSV y lo convierte en una matriz de filas y campos; recibe el contenido completo del fichero como texto
function parsearCsv(texto) {
  // Acumulamos aquí las filas ya completadas
  const filas = [];
  // Guardamos los campos de la fila que estamos construyendo en cada momento
  let fila = [];
  // Vamos concatenando aquí los caracteres del campo actual
  let campo = '';
  // Marcamos si estamos dentro de un valor entrecomillado, donde comas y saltos de línea no separan campos
  let entreComillas = false;

  // Recorremos el texto carácter a carácter para ir reconstruyendo filas y campos
  for (let i = 0; i < texto.length; i++) {
    // Tomamos el carácter actual para decidir cómo tratarlo
    const c = texto[i];

    // Si estamos dentro de comillas, tratamos el contenido como texto literal salvo el cierre de comillas
    if (entreComillas) {
      // Cualquier carácter que no sea comilla se añade tal cual al campo
      if (c !== '"') campo += c;
      // Dos comillas seguidas dentro de un valor representan una comilla literal escapada
      else if (texto[i + 1] === '"') { campo += '"'; i++; }
      // Una comilla suelta cierra el valor entrecomillado
      else entreComillas = false;
    } else if (c === '"') {
      // Fuera de comillas, una comilla abre un valor entrecomillado
      entreComillas = true;
    } else if (c === ',') {
      // Una coma fuera de comillas separa el campo actual del siguiente
      fila.push(campo);
      campo = '';
    } else if (c === '\n') {
      // Un salto de línea fuera de comillas cierra la fila actual y empieza una nueva
      fila.push(campo);
      filas.push(fila);
      fila = [];
      campo = '';
    } else {
      // Cualquier otro carácter se añade directamente al campo en curso
      campo += c;
    }
  }
  // Si queda contenido pendiente sin cerrar con salto de línea, lo añadimos como última fila
  if (campo || fila.length) { fila.push(campo); filas.push(fila); }

  // Devolvemos las filas descartando las que están completamente vacías
  return filas.filter(f => f.some(v => v.trim()));
}

// Función que prepara un valor para escribirlo como campo CSV; recibe el valor a convertir y lo entrecomilla si contiene comas, comillas o saltos de línea
function escapar(valor) {
  // Convertimos el valor a texto, usando cadena vacía si es nulo o indefinido
  const texto = String(valor ?? '');
  // Si el texto contiene comillas, comas o saltos de línea lo envolvemos en comillas duplicando las internas; si no, lo dejamos tal cual
  return /[",\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
}

// Función que prepara el fichero CSV de movimientos: crea la carpeta y el fichero con cabeceras si aún no existen
function inicializar() {
  // Creamos la carpeta que contendrá el fichero, incluidas las carpetas intermedias que falten
  fs.mkdirSync(path.dirname(RUTA), { recursive: true });
  // Si el fichero de movimientos todavía no existe, lo creamos con solo la fila de cabeceras
  if (!fs.existsSync(RUTA)) {
    fs.writeFileSync(RUTA, COLUMNAS.join(',') + '\n', 'utf-8');
  }
  // Devolvemos la ruta del fichero para informar de dónde se están guardando los datos
  return RUTA;
}

// Función que lee el fichero CSV y devuelve los movimientos como objetos JavaScript
function leerCsv() {
  // Si el fichero aún no existe, no hay movimientos que leer
  if (!fs.existsSync(RUTA)) return [];

  // Leemos el contenido completo del fichero como texto
  let texto = fs.readFileSync(RUTA, 'utf-8');
  // Eliminamos la marca de orden de bytes (BOM) inicial si el fichero la incluye
  if (texto.charCodeAt(0) === 0xfeff) texto = texto.slice(1);
  // Normalizamos los distintos tipos de salto de línea a un único formato
  texto = texto.replace(/\r\n?/g, '\n');

  // Convertimos el texto normalizado en filas y campos usando el parser CSV
  const filas = parsearCsv(texto);
  // Si solo hay cabecera o no hay ninguna fila, no existen movimientos que devolver
  if (filas.length < 2) return [];

  // Descartamos la fila de cabeceras y transformamos cada fila restante en un objeto movimiento con sus campos tipados
  return filas.slice(1).map(f => ({
    id: Number(f[0]),
    fecha: (f[1] || '').trim(),
    mes: (f[2] || '').trim(),
    descripcion: (f[3] || '').trim(),
    categoria: (f[4] || '').trim(),
    ingresos: Number(f[5]) || 0,
    gastos: Number(f[6]) || 0,
    balance: 0
  }));
}

// Función que vuelca una lista de movimientos al fichero CSV; recibe el array de movimientos ya calculado a escribir
function escribirCsv(movimientos) {
  // Convertimos cada movimiento en su línea de texto CSV, formateando los importes con dos decimales y escapando los valores
  const lineas = movimientos.map(m =>
    [m.id, m.fecha, m.mes, m.descripcion, m.categoria,
     m.ingresos.toFixed(2), m.gastos.toFixed(2), m.balance.toFixed(2)]
      .map(escapar).join(',')
  );
  // Componemos el contenido final uniendo la fila de cabeceras con todas las líneas de movimientos
  const contenido = [COLUMNAS.join(','), ...lineas].join('\n') + '\n';

  // Escribimos primero en un fichero temporal para evitar dejar el CSV a medias si algo falla
  fs.writeFileSync(`${RUTA}.tmp`, contenido, 'utf-8');
  // Sustituimos el fichero definitivo por el temporal una vez escrito por completo
  fs.renameSync(`${RUTA}.tmp`, RUTA);
}

// --- Validación ---

// Función que valida que un identificador recibido sea un entero positivo; recibe el valor sin tipar tal como llega desde la petición
function validarId(valor) {
  // Convertimos el valor recibido a número
  const id = Number(valor);
  // Si no es un entero o no es positivo, rechazamos el identificador
  if (!Number.isInteger(id) || id <= 0) {
    throw error('id debe ser un entero positivo');
  }
  // Devolvemos el identificador ya validado y convertido a número
  return id;
}

// Función que valida y normaliza los datos de un movimiento antes de guardarlo; recibe el objeto con los datos enviados por el cliente
function validar(datos) {
  // Tomamos la fecha recibida como texto, sin espacios sobrantes
  const fecha = String(datos.fecha || '').trim();
  // Si la fecha no cumple el formato AAAA-MM-DD, la rechazamos
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    throw error('fecha debe tener formato YYYY-MM-DD');
  }

  // Separamos la fecha en año, mes y día como números
  const [anio, mes, dia] = fecha.split('-').map(Number);
  // Calculamos cuántos días tiene ese mes concreto para poder validar el día
  const diasDelMes = new Date(Date.UTC(anio, mes, 0)).getUTCDate();
  // Si el mes o el día están fuera de rango para esa fecha, la rechazamos por no existir en el calendario
  if (mes < 1 || mes > 12 || dia < 1 || dia > diasDelMes) {
    throw error(`la fecha ${fecha} no existe en el calendario`);
  }

  // Tomamos la descripción recibida como texto, sin espacios sobrantes
  const descripcion = String(datos.descripcion || '').trim();
  // Si la descripción queda vacía, la rechazamos por ser obligatoria
  if (!descripcion) throw error('descripcion es obligatoria');

  // Tomamos la categoría recibida como texto, sin espacios sobrantes
  const categoria = String(datos.categoria || '').trim();
  // Si la categoría no está entre las admitidas, la rechazamos indicando las categorías válidas
  if (!CATEGORIAS.includes(categoria)) {
    throw error(`categoria debe ser una de: ${CATEGORIAS.join(', ')}`);
  }

  // Convertimos el importe recibido a número
  const cantidad = Number(datos.importe);
  // Si no es un número finito o no es mayor que cero, lo rechazamos
  if (!Number.isFinite(cantidad) || cantidad <= 0) {
    throw error('importe debe ser un número mayor que cero');
  }
  // Redondeamos el importe a dos decimales para evitar errores de precisión con números en coma flotante
  const importe = Math.round(cantidad * 100) / 100;
  // Determinamos si la categoría elegida corresponde a un ingreso o a un gasto
  const esIngreso = CATEGORIAS_INGRESO.includes(categoria);

  // Devolvemos el movimiento ya normalizado, repartiendo el importe entre ingresos o gastos según el tipo de categoría
  return {
    id: 0, fecha, mes: fecha.slice(0, 7), descripcion, categoria,
    ingresos: esIngreso ? importe : 0,
    gastos: esIngreso ? 0 : importe,
    balance: 0
  };
}

// --- Balances ---

// Función que calcula el balance acumulado de una lista de movimientos ordenados por fecha; recibe el array de movimientos a procesar
function calcularBalances(movimientos) {
  // Ordenamos una copia de los movimientos por fecha ascendente, sin modificar el array original
  const ordenados = [...movimientos].sort((a, b) => a.fecha.localeCompare(b.fecha));
  // Iniciamos el acumulador de balance en céntimos para evitar errores de coma flotante
  let acumulado = 0;

  // Recorremos los movimientos ya ordenados para ir acumulando su efecto en el balance
  for (const mov of ordenados) {
    // Sumamos los ingresos y restamos los gastos del movimiento, trabajando en céntimos para mantener precisión
    acumulado += Math.round(mov.ingresos * 100) - Math.round(mov.gastos * 100);
    // Convertimos el acumulado de céntimos a unidades y lo guardamos como balance del movimiento
    mov.balance = acumulado / 100;
  }
  // Devolvemos los movimientos ya ordenados y con su balance calculado
  return ordenados;
}

// --- Operaciones ---

// Función que devuelve los movimientos con balance calculado, opcionalmente filtrados por mes; recibe el mes en formato AAAA-MM o vacío
function listar(mes) {
  // Si se indicó un mes pero no tiene el formato esperado, lo rechazamos
  if (mes && !/^\d{4}-\d{2}$/.test(mes)) {
    throw error('mes debe tener formato YYYY-MM');
  }
  // Leemos todos los movimientos del CSV y calculamos su balance acumulado
  const movimientos = calcularBalances(leerCsv());
  // Si se pidió un mes concreto, devolvemos solo los movimientos de ese mes; si no, los devolvemos todos
  return mes ? movimientos.filter(m => m.mes === mes) : movimientos;
}

// Función que crea un nuevo movimiento a partir de los datos recibidos y lo persiste en el CSV; recibe los datos sin validar del nuevo movimiento
function crear(datos) {
  // Validamos y normalizamos los datos recibidos antes de crear el movimiento
  const nuevo = validar(datos);
  // Leemos los movimientos ya existentes para poder calcular el nuevo identificador
  const existentes = leerCsv();
  // Asignamos como identificador el siguiente número disponible, o 1 si no hay movimientos previos
  nuevo.id = existentes.length ? Math.max(...existentes.map(m => m.id)) + 1 : 1;

  // Añadimos el nuevo movimiento a los existentes, recalculamos los balances y guardamos el resultado en el CSV
  escribirCsv(calcularBalances([...existentes, nuevo]));
  // Devolvemos el movimiento recién creado, ya con su identificador asignado
  return nuevo;
}

// Función que actualiza un movimiento existente; recibe el identificador solicitado y los nuevos datos a aplicar
function actualizar(idSolicitado, datos) {
  // Validamos que el identificador recibido sea un entero positivo
  const id = validarId(idSolicitado);
  // Leemos todos los movimientos actuales del CSV
  const movimientos = leerCsv();
  // Buscamos la posición del movimiento que coincide con el identificador solicitado
  const indice = movimientos.findIndex(m => m.id === id);

  // Si no existe ningún movimiento con ese identificador, lo notificamos con un error 404
  if (indice === -1) throw error(`Movimiento ${id} no encontrado`, 404);

  // Validamos y normalizamos los nuevos datos, conservando el identificador original
  const actualizado = { ...validar(datos), id };
  // Sustituimos el movimiento antiguo por el actualizado en esa posición
  movimientos[indice] = actualizado;
  // Recalculamos los balances de todos los movimientos y guardamos el resultado en el CSV
  escribirCsv(calcularBalances(movimientos));
  // Devolvemos el movimiento ya actualizado
  return actualizado;
}

// Función que elimina un movimiento existente; recibe el identificador solicitado a eliminar
function eliminar(idSolicitado) {
  // Validamos que el identificador recibido sea un entero positivo
  const id = validarId(idSolicitado);
  // Leemos todos los movimientos actuales del CSV
  const movimientos = leerCsv();
  // Construimos la lista de movimientos descartando el que tiene el identificador solicitado
  const restantes = movimientos.filter(m => m.id !== id);

  // Si la lista no ha cambiado de tamaño, es que no existía ningún movimiento con ese identificador
  if (restantes.length === movimientos.length) {
    throw error(`Movimiento ${id} no encontrado`, 404);
  }
  // Recalculamos los balances de los movimientos restantes y guardamos el resultado en el CSV
  escribirCsv(calcularBalances(restantes));
}

// Exportamos las funciones públicas del servicio de movimientos para que las use el router
module.exports = { inicializar, listar, crear, actualizar, eliminar };
