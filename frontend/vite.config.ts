import { defineConfig } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'

// https://vite.dev/config/
// Configuración de Vite: activa el plugin de React con el preset del compilador de React vía Babel, y redirige las peticiones a /api hacia el backend local.
export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})
