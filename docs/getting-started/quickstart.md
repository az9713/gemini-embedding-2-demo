# Quickstart

Get the app running locally in under 5 minutes. See [prerequisites](prerequisites.md) before starting.

---

1. **Install dependencies**

   ```bash
   npm install
   ```

   Expected output ends with something like `added 312 packages`.

2. **Add your Gemini API key**

   Create a file named `.env.local` in the project root:

   ```bash
   NEXT_PUBLIC_GEMINI_API_KEY=your-api-key-here
   ```

   Replace `your-api-key-here` with the key you created in the [prerequisites](prerequisites.md). The file is already in `.gitignore`.

   > **Warning:** The `NEXT_PUBLIC_` prefix means this key is embedded in the browser bundle. Do not commit it or use a sensitive production key.

3. **Start the dev server**

   ```bash
   npm run dev
   ```

   Expected output:

   ```
   ▲ Next.js 15.x
   - Local:        http://localhost:3000
   - Ready in Xs
   ```

4. **Open the app**

   Navigate to [http://localhost:3000](http://localhost:3000).

   The app loads and immediately shows a spinner labeled "Initializing Embeddings...". This takes 5–15 seconds while it fetches the dataset and generates embeddings for all 30 initial items.

5. **Run your first search**

   Type `cat` in the search bar and press Enter. The three lanes re-sort to show the most semantically similar text, image, and audio items at the top, with percentage scores and blue highlights on strong matches.

---

## What just happened

The app fetched 10 images and 10 audio files from Google's CDN via `/api/dataset`, then called `gemini-embedding-2-preview` once with all 30 items in a single batch request to generate their 3072-dimensional embeddings. When you searched, it generated one more embedding for "cat" and computed cosine similarity against every stored embedding.

---

## Next steps

- Read [what is this](../overview/what-is-this.md) to understand how multimodal search works
- Read [embeddings](../concepts/embeddings.md) to understand what the similarity scores mean
- See [add an item](../concepts/multimodal-search.md#adding-items) to extend the dataset with your own content
