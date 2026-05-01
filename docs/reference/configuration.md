# Configuration reference

---

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_GEMINI_API_KEY` | Yes | Gemini API key used by the browser to call `gemini-embedding-2-preview`. Must have the `NEXT_PUBLIC_` prefix to be accessible from client-side code. |

Set in `.env.local` at the project root:

```bash
NEXT_PUBLIC_GEMINI_API_KEY=AIza...
```

> **Note:** The README contains a typo — it refers to `GEMINI_API_KEY`, but the code reads `NEXT_PUBLIC_GEMINI_API_KEY`. Use the latter.

> **Security:** `NEXT_PUBLIC_` variables are embedded in the browser bundle and visible to anyone who inspects your app. Use a restricted API key, or add server-side proxying before deploying publicly.

---

## Gemini model

| Setting | Value |
|---------|-------|
| Model ID | `gemini-embedding-2-preview` |
| Output dimensions | 3072 |
| SDK | `@google/genai` v1.17+ |

The model ID is hard-coded in `lib/embeddings.ts:14`. To switch to a different embedding model, update both `getEmbedding` and `getBatchEmbeddings` functions in that file.

---

## File upload constraints

| Constraint | Value | Source |
|-----------|-------|--------|
| Accepted image types | `image/jpeg`, `image/png` | `app/page.tsx:201` |
| Accepted audio types | `audio/mpeg`, `audio/wav`, `audio/mp3`, `audio/x-wav` | `app/page.tsx:202` |
| Max audio duration | 80 seconds | `app/page.tsx:229` |
| Max input tokens | 8192 | Gemini model limit |

---

## Similarity thresholds

Hard-coded in `app/page.tsx`. See [Similarity thresholds](../concepts/multimodal-search.md#similarity-thresholds) for values and rationale.

---

## Next.js configuration

Key settings in `next.config.ts`:

| Setting | Value | Reason |
|---------|-------|--------|
| `output` | `standalone` | Produces a self-contained build for containerized deployment |
| `reactStrictMode` | `true` | |
| `typescript.ignoreBuildErrors` | `false` | TypeScript errors fail the build |
| `eslint.ignoreDuringBuilds` | `true` | ESLint does not block production builds |
| Remote image hosts | `picsum.photos`, `www.gstatic.com` | Required for `next/image` to load external images |
| `transpilePackages` | `['motion']` | Motion (Framer Motion) requires transpilation in Next.js 15 |

---

## Build commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server on port 3000 |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run clean` | Clear Next.js build cache |
