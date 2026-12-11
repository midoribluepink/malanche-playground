import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Configuración de Vite. El plugin de React habilita Fast Refresh durante
// el desarrollo y configura la transformación JSX.
export default defineConfig({
  plugins: [react()],
})
