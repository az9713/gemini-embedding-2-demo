# Common issues

---

## "Embedding generation failed" banner appears on load

**Cause:** The Gemini API call failed. Most likely causes: API key missing, wrong variable name, or the key lacks access to `gemini-embedding-2-preview`.

**Fix:**

1. Check that `.env.local` exists in the project root and contains:

   ```bash
   NEXT_PUBLIC_GEMINI_API_KEY=your-actual-key
   ```

2. Confirm the variable name is exactly `NEXT_PUBLIC_GEMINI_API_KEY`. The README incorrectly shows `GEMINI_API_KEY` — that name will not work.

3. Restart the dev server after editing `.env.local` (Next.js does not hot-reload env files):

   ```bash
   npm run dev
   ```

4. If the key is set correctly, open the browser console and look for the error message on the failed Gemini API call. A `403` means the key is invalid or lacks access; a `429` means the key has hit its quota.

---

## Dataset files are missing — only text items appear

**Cause:** The `/api/dataset` route failed to fetch files from `www.gstatic.com`. The route silently skips files that fail and returns an empty array if all fail.

**Fix:**

1. Check that your network can reach `https://www.gstatic.com`. Open the URL in a browser tab — you should get a redirect or 404, not a connection error.

2. If you're behind a corporate proxy, configure Node.js to use it:

   ```bash
   HTTPS_PROXY=http://proxy.example.com:8080 npm run dev
   ```

3. Check the Next.js server console (the terminal running `npm run dev`) for `Error fetching` lines that show which URLs failed and why.

---

## Uploaded image or audio returns "The provided input format is not supported"

**Cause:** The file's MIME type is not in the accepted list. The browser's `file.type` field is checked, not the file extension. Some files have unexpected MIME types even with correct extensions.

**Fix:**

- Images: use only JPG (`image/jpeg`) or PNG (`image/png`). WEBP, GIF, HEIC are not accepted.
- Audio: use only MP3 (`audio/mpeg`) or WAV (`audio/wav`). AAC, OGG, FLAC are not accepted.
- If the file format looks correct but still fails, try re-exporting from your media tool as a standard JPG or WAV.

---

## Audio upload rejected with "Audio files must be shorter than 80 seconds"

**Cause:** The file's duration exceeds the 80-second limit enforced before the embedding request is sent.

**Fix:** Trim the audio to under 80 seconds using any audio editor. This limit comes from the Gemini API's maximum input token constraint (8192 tokens), not from the UI.

---

## "Initializing Embeddings..." spinner never goes away

**Cause:** Usually a network timeout on the dataset fetch or the batch embedding request. Both operations happen in the same `init()` call and both contact external services.

**Fix:**

1. Open the browser developer tools → Network tab.
2. Look for a failed request to `/api/dataset` or a Gemini API endpoint.
3. Check the error — a timeout suggests a slow network, a `500` from `/api/dataset` means all CDN fetches failed (see "Dataset files are missing" above).

If the problem is intermittent, try refreshing the page. The app does not retry failed requests automatically.

---

## Dark mode flashes to light on hard refresh

**Cause:** There is a brief moment between HTML render and JavaScript execution where the theme class hasn't been applied yet. The layout includes an inline script to apply the dark class before the page paints, but some browsers or extensions may interfere.

**Fix:** This is a cosmetic issue and does not affect functionality. It is expected behavior in SSR/SSG environments. The `suppressHydrationWarning` attributes in `app/layout.tsx` suppress the related React warning.
