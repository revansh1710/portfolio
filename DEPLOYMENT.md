# Deployment & Operations Guide

## Local Development

```bash
npm install
npm run dev
```

## Production Build & Verification

```bash
npm run build
npm run preview
```

## Testing

```bash
# Unit & integration tests (Vitest)
npm test

# End-to-end browser tests against production build (Playwright)
npm run test:e2e
```

## Static Hosting (Vercel / Netlify / Cloudflare Pages)

- **Build command**: `npm run build`
- **Output directory**: `dist`
- **SPA Routing**: Serve `index.html` for all routes if adding custom paths.
- **Asset Caching**: Vite emits content-hashed assets in `dist/assets/` which can be cached with `Cache-Control: public, max-age=31536000, immutable`, while `index.html` should use `Cache-Control: no-cache`.
