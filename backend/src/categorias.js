// Definimos el listado cerrado de categorías admitidas para clasificar los movimientos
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

// Marcamos qué categorías, de entre todas, se consideran ingresos en lugar de gastos
const CATEGORIAS_INGRESO = ['Nomina', 'Otros Ingresos'];

// Exportamos ambos listados para que otros módulos puedan validar y clasificar movimientos
module.exports = { CATEGORIAS, CATEGORIAS_INGRESO };
