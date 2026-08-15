const fs = require('fs');
const path = require('path');
const { CATEGORIAS, CATEGORIAS_INGRESO } = require('./categorias');

const RUTA = process.env.MOVIMIENTOS_CSV;
const COLUMNAS = ['Id', 'Fecha', 'Mes', 'Descripción', 'Categoría', 'Ingresos', 'Gastos', 'Balance'];

// --- Errores ---

function error(mensaje, status = 400) {
  const e = new Error(mensaje);
  e.status = status;
  return e;
}

// --- CSV ---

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

function escapar(valor) {
  const texto = String(valor ?? '');
  return /[",\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
}

function inicializar() {
  fs.mkdirSync(path.dirname(RUTA), { recursive: true });
  if (!fs.existsSync(RUTA)) {
    fs.writeFileSync(RUTA, COLUMNAS.join(',') + '\n', 'utf-8');
  }
  return RUTA;
}

function leerCsv() {
  if (!fs.existsSync(RUTA)) return [];

  let texto = fs.readFileSync(RUTA, 'utf-8');
  if (texto.charCodeAt(0) === 0xfeff) texto = texto.slice(1);
  texto = texto.replace(/\r\n?/g, '\n');

  const filas = parsearCsv(texto);
  if (filas.length < 2) return [];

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

function escribirCsv(movimientos) {
  const lineas = movimientos.map(m =>
    [m.id, m.fecha, m.mes, m.descripcion, m.categoria,
     m.ingresos.toFixed(2), m.gastos.toFixed(2), m.balance.toFixed(2)]
      .map(escapar).join(',')
  );
  const contenido = [COLUMNAS.join(','), ...lineas].join('\n') + '\n';

  fs.writeFileSync(`${RUTA}.tmp`, contenido, 'utf-8');
  fs.renameSync(`${RUTA}.tmp`, RUTA);
}

// --- Validación ---

function validarId(valor) {
  const id = Number(valor);
  if (!Number.isInteger(id) || id <= 0) {
    throw error('id debe ser un entero positivo');
  }
  return id;
}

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

  const cantidad = Number(datos.importe);
  if (!Number.isFinite(cantidad) || cantidad <= 0) {
    throw error('importe debe ser un número mayor que cero');
  }
  const importe = Math.round(cantidad * 100) / 100;
  const esIngreso = CATEGORIAS_INGRESO.includes(categoria);

  return {
    id: 0, fecha, mes: fecha.slice(0, 7), descripcion, categoria,
    ingresos: esIngreso ? importe : 0,
    gastos: esIngreso ? 0 : importe,
    balance: 0
  };
}

// --- Balances ---

function calcularBalances(movimientos) {
  const ordenados = [...movimientos].sort((a, b) => a.fecha.localeCompare(b.fecha));
  let acumulado = 0;

  for (const mov of ordenados) {
    acumulado += Math.round(mov.ingresos * 100) - Math.round(mov.gastos * 100);
    mov.balance = acumulado / 100;
  }
  return ordenados;
}

// --- Operaciones ---

function listar(mes) {
  if (mes && !/^\d{4}-\d{2}$/.test(mes)) {
    throw error('mes debe tener formato YYYY-MM');
  }
  const movimientos = calcularBalances(leerCsv());
  return mes ? movimientos.filter(m => m.mes === mes) : movimientos;
}

function crear(datos) {
  const nuevo = validar(datos);
  const existentes = leerCsv();
  nuevo.id = existentes.length ? Math.max(...existentes.map(m => m.id)) + 1 : 1;

  escribirCsv(calcularBalances([...existentes, nuevo]));
  return nuevo;
}

function actualizar(idSolicitado, datos) {
  const id = validarId(idSolicitado);
  const movimientos = leerCsv();
  const indice = movimientos.findIndex(m => m.id === id);

  if (indice === -1) throw error(`Movimiento ${id} no encontrado`, 404);

  const actualizado = { ...validar(datos), id };
  movimientos[indice] = actualizado;
  escribirCsv(calcularBalances(movimientos));
  return actualizado;
}

function eliminar(idSolicitado) {
  const id = validarId(idSolicitado);
  const movimientos = leerCsv();
  const restantes = movimientos.filter(m => m.id !== id);

  if (restantes.length === movimientos.length) {
    throw error(`Movimiento ${id} no encontrado`, 404);
  }
  escribirCsv(calcularBalances(restantes));
}

module.exports = { inicializar, listar, crear, actualizar, eliminar };
