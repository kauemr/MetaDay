import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Para GitHub Pages, mantenha '/metaday/' se o repositório se chamar "metaday".
// Se o nome for diferente, troque pelo nome exato: '/nome-do-repositorio/'.
// Para testar localmente, a configuração também funciona.
export default defineConfig({
  plugins: [react()],
  base: '/metaday/'
})
