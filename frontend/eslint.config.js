// eslint.config.js
import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import prettier from 'eslint-config-prettier'

// Configuración de ESLint: combina las reglas recomendadas de JS y TypeScript con reglas específicas de React y las excepciones de Prettier.
export default tseslint.config(
  // Excluimos del análisis las carpetas generadas o de dependencias
  { ignores: ['dist', 'node_modules', 'coverage', 'build'] },

  js.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,

  {
    // Reglas aplicadas a los ficheros TypeScript y TSX del proyecto
    files: ['**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],

      eqeqeq: ['error', 'always'],
      'no-var': 'error',
      'prefer-const': 'error',
      'no-console': ['warn', { allow: ['warn', 'error'] }],

      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
    },
  },

  {
    // Para los ficheros JS/MJS desactivamos el chequeo de tipos, ya que no forman parte del proyecto TypeScript
    files: ['**/*.{js,mjs}'],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: { globals: globals.browser },
  },

  // Archivos CommonJS del propio repo (configs de herramientas): module/require son globales de Node
  {
    // Para los ficheros CommonJS del repo, usamos el sistema de módulos y los globales propios de Node
    files: ['**/*.cjs'],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: {
      sourceType: 'commonjs',
      globals: globals.node,
    },
  },

  // Aplicamos al final la configuración de Prettier para desactivar las reglas de formato que puedan chocar con él
  prettier,
)
