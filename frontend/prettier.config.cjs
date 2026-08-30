// prettier.config.cjs
/** @type {import('prettier').Config} */
// Configuración de Prettier: sin punto y coma, comillas simples, coma final en todos los casos, ancho de línea de 100, sangría de 2 espacios, paréntesis siempre en flechas y saltos de línea estilo Unix.
module.exports = {
  semi: false,
  singleQuote: true,
  trailingComma: 'all',
  printWidth: 100,
  tabWidth: 2,
  arrowParens: 'always',
  endOfLine: 'lf',
}
