import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const securityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob:",
  "connect-src 'self' https://bzxzntkyjsvwgoyjtwym.supabase.co wss://bzxzntkyjsvwgoyjtwym.supabase.co",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "form-action 'self'",
  "frame-src 'none'",
  "upgrade-insecure-requests",
].join('; ')

function productionSecurityPolicyPlugin() {
  return {
    name: 'metaday-production-security-policy',
    transformIndexHtml: {
      order: 'post',
      handler(html, context) {
        // Keep Vite's local development tools working; apply the policy to builds only.
        if (!context.bundle || html.includes('http-equiv="Content-Security-Policy"')) return html

        const securityMeta = [
          `<meta http-equiv="Content-Security-Policy" content="${securityPolicy}">`,
          '<meta name="referrer" content="strict-origin-when-cross-origin">',
        ].join('\n    ')

        return html.replace('</head>', `    ${securityMeta}\n  </head>`)
      },
    },
  }
}

export default defineConfig({
  plugins: [react(), productionSecurityPolicyPlugin()],
  base: '/MetaDay/'
})
