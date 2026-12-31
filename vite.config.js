import { defineConfig } from 'vite'

// 카톡 미리보기 이미지는 절대 주소가 필요해서, Vercel이 알려주는 주소를 빌드할 때 넣는다.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL
const site = process.env.SITE_URL || (host ? `https://${host}` : '')

export default defineConfig({
  plugins: [{ name: 'site-url', transformIndexHtml: { order: 'pre', handler: (html) => html.replaceAll('%SITE_URL%', site) } }],
  build: { chunkSizeWarningLimit: 1200 },
})
