# System design

## Architecture overview

```
Browser
┌──────────────────────────────────────────────────────────────┐
│                                                              │
│  app/page.tsx  (EmbeddingPlayground)                         │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  React state: items[], seedItem, selectedItem        │   │
│  │                                                      │   │
│  │  on mount ──────► GET /api/dataset ──► fetchFile()  │   │
│  │                         │                           │   │
│  │                         ▼                           │   │
│  │             base64 images + audio                   │   │
│  │                         │                           │   │
│  │                         ▼                           │   │
│  │  getBatchEmbeddings()  ──► Gemini API               │   │
│  │                         │                           │   │
│  │                         ▼                           │   │
│  │           3072-dim vectors stored in items[]         │   │
│  │                                                     │   │
│  │  on search ─────► getEmbedding() ──► Gemini API    │   │
│  │                         │                           │   │
│  │                         ▼                           │   │
│  │  cosineSimilarity() ─► ranked lane results          │   │
│  └──────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────┘

Next.js server
┌─────────────────────────┐
│  GET /api/dataset       │
│  app/api/dataset/route  │
│  Fetches from gstatic   │
└─────────────────────────┘

External
┌─────────────────────────────┐   ┌──────────────────────────────┐
│  Google gstatic CDN         │   │  Google Gemini API           │
│  images/*.png               │   │  gemini-embedding-2-preview  │
│  audio/*.wav                │   │  embedContent endpoint       │
└─────────────────────────────┘   └──────────────────────────────┘
```

## Component breakdown

| Component / File | Responsibility |
|-----------------|---------------|
| `app/page.tsx` | Entire frontend: state management, UI rendering, user interactions, embedding calls |
| `app/components/EmbeddingMap.tsx` | 2D scatter plot view; runs PCA via `ml-pca`, renders SVG via React + D3 scales |
| `lib/embeddings.ts` | Gemini API client wrapper: `getEmbedding`, `getBatchEmbeddings`, `cosineSimilarity` |
| `lib/utils.ts` | `cn()` utility — Tailwind class merging (clsx + tailwind-merge) |
| `hooks/use-mobile.ts` | Responsive breakpoint detection |
| `app/api/dataset/route.ts` | Server-side dataset loader: fetches CDN files and proxies them as base64 |
| `app/layout.tsx` | Root HTML shell, font loading, dark-mode flash prevention |

## Data flows

### Startup

1. `page.tsx` mounts; `init()` runs.
2. `fetch('/api/dataset')` hits the Next.js API route.
3. The route fetches all 20 CDN files in parallel via `Promise.all`.
4. Files are converted to base64 and returned as JSON.
5. `getBatchEmbeddings()` sends all 30 items (10 text + 20 media) to Gemini in one request.
6. Embeddings are stored in the `items` state array alongside each item's metadata.

### Text search

1. User types text and presses Enter.
2. `handleTextSearch()` calls `getEmbedding(text)` → Gemini API.
3. Returned vector is stored in a `seedItem` (not in `items[]`).
4. `laneResults` memo recomputes: for each item, compute `cosineSimilarity(seedItem.embedding, item.embedding)` → sort descending per lane.
5. React re-renders the lanes with scores and visual highlights.

### File upload

Same as text search, but the file is read as base64 by `FileReader` and passed to `getEmbedding()` as a `MultimodalPart[]` array with `inlineData`.

## Key design decisions

### Embedding calls run in the browser

The `NEXT_PUBLIC_GEMINI_API_KEY` variable makes the API key available client-side. This keeps the architecture simple — no backend embedding service needed — but means the key is visible in the browser bundle.

This is acceptable for a local demo. For a deployed production app, embedding generation should move to a server-side API route so the key stays private.

### All state is in memory

No database, no localStorage (except the theme preference). All embeddings are recomputed on page refresh. This keeps the app stateless and avoids schema complexity, at the cost of a ~10-second cold start on each page load.

### Single-file frontend

The entire UI is in `app/page.tsx`. This is manageable at the current scale (~1250 lines). If new modalities or features are added, breaking it into sub-components would improve maintainability.

### Server-side dataset proxy

The dataset route exists because fetching cross-origin binary files directly from the browser would require CORS headers on the CDN. Proxying via a Next.js API route avoids that dependency.

## Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `@google/genai` | ^1.17.0 | Gemini API client |
| `next` | ^15.4.9 | Framework |
| `react` | ^19.2.1 | UI |
| `motion` | ^12.23.24 | Animations |
| `d3` + `ml-pca` | — | Listed as dependencies but unused in current UI |
| `tailwindcss` | 4.1.11 | Styling |
| `react-dropzone` | ^15.0.0 | Listed as dependency but drag-and-drop not currently implemented |
