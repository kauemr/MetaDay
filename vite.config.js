import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

function createSecurityPolicy(supabaseOrigin) {
  const websocketOrigin = supabaseOrigin.replace(/^https:/, 'wss:').replace(/^http:/, 'ws:')
  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob:",
    `connect-src 'self' ${supabaseOrigin} ${websocketOrigin}`,
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "form-action 'self'",
    "frame-src 'none'",
    "upgrade-insecure-requests",
  ].join('; ')
}

function productionSecurityPolicyPlugin(isProductionBuild, securityPolicy) {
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
  const configuredSupabaseUrl = env.VITE_SUPABASE_URL || 'https://bzxzntkyjsvwgoyjtwym.supabase.co'
  const parsedSupabaseUrl = new URL(configuredSupabaseUrl)
  if (command === 'build' && parsedSupabaseUrl.protocol !== 'https:') {
    throw new Error('VITE_SUPABASE_URL must use HTTPS for production builds.')
  }
  const securityPolicy = createSecurityPolicy(parsedSupabaseUrl.origin)

  // GitHub Pages serves MetaDay below /MetaDay/, while Cloudflare Pages
  // serves the same app at the root of its *.pages.dev hostname.
  const base = env.VITE_BASE_PATH || (process.env.CF_PAGES === '1' ? '/' : '/MetaDay/')

  return {
    plugins: [react(), productionSecurityPolicyPlugin(command === 'build', securityPolicy)],
    base,
  }
})
