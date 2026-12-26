import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

const DEFAULT_SUPABASE_URL = 'https://bzxzntkyjsvwgoyjtwym.supabase.co'

function getSupabaseOrigins(value) {
  const candidate = value?.trim() || DEFAULT_SUPABASE_URL
  let parsed

  try {
    parsed = new URL(candidate)
  } catch {
    throw new Error('VITE_SUPABASE_URL precisa ser uma URL absoluta válida.')
  }

  if (parsed.protocol !== 'https:' || !parsed.hostname.endsWith('.supabase.co')) {
    throw new Error('VITE_SUPABASE_URL deve apontar para um projeto Supabase HTTPS.')
  }

  return {
    https: parsed.origin,
    websocket: `wss://${parsed.host}`,
  }
}

function productionSecurityPolicyPlugin(isProductionBuild, supabaseOrigins) {
  const securityPolicy = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob:",
    `connect-src 'self' ${supabaseOrigins.https} ${supabaseOrigins.websocket}`,
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "form-action 'self'",
    "frame-src 'none'",
    "upgrade-insecure-requests",
  ].join('; ')

  return {
    name: 'metaday-production-security-policy',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        // Do not interfere with Vite's local dev server or HMR.
        if (!isProductionBuild || html.includes('http-equiv="Content-Security-Policy"')) return html

        const securityMeta = [
          `<meta http-equiv="Content-Security-Policy" content="${securityPolicy}">`,
          '<meta name="referrer" content="strict-origin-when-cross-origin">',
        ].join('\n    ')

        return html.replace('</head>', `    ${securityMeta}\n  </head>`)
      },
    },
  }
}

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const supabaseOrigins = getSupabaseOrigins(env.VITE_SUPABASE_URL)

  return {
    plugins: [react(), productionSecurityPolicyPlugin(command === 'build', supabaseOrigins)],
    base: '/MetaDay/',
  }
})
