# Prerequisites

Two things are required before running the app.

---

### Node.js 18+

```bash
node --version
```

Expected output: `v18.x.x` or higher. If missing, install from [nodejs.org](https://nodejs.org/download).

---

### Gemini API key

The app calls the Gemini API directly from the browser. You need an API key with access to the `gemini-embedding-2-preview` model.

1. Go to [Google AI Studio](https://aistudio.google.com) and sign in.
2. Click **Get API key** → **Create API key**.
3. Copy the key — you'll add it to `.env.local` in the next step.

> **Note:** The API key is sent from the browser (it uses the `NEXT_PUBLIC_` prefix). Do not use a production key in this app or deploy it publicly without adding server-side API proxying.

---

### Network access to `gstatic.com`

On startup the app fetches dataset files from `www.gstatic.com`. No authentication required, but the server must be able to reach that host. If you're behind a corporate proxy that blocks it, see [Dataset files are missing](../troubleshooting/common-issues.md#dataset-files-are-missing).
