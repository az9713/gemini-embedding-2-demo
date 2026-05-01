# Key concepts

**Cosine similarity** — A score between −1 and 1 that measures how close two vectors point in the same direction. In this app, 1.0 means identical, 0.0 means unrelated. All displayed scores are multiplied by 100 and shown as a percentage. See [Embeddings](../concepts/embeddings.md) for the math.

**Dataset** — The pre-loaded collection of items the app searches against. On startup, the app fetches 10 images and 10 audio files from Google's CDN and generates their embeddings, combined with 10 hard-coded text phrases. These items populate the three search lanes.

**Embedding** — A fixed-size array of floating-point numbers (3072 dimensions in this app) that encodes the semantic meaning of a piece of content. Two pieces of content with similar meanings will have similar embeddings. Produced by the Gemini Embedding 2 model.

**Embedding vector** — See *embedding*. The two terms are used interchangeably in this codebase.

**Gemini Embedding 2** — The multimodal embedding model (`gemini-embedding-2-preview`) that converts text, images, and audio into embeddings. It uses a single shared vector space, so embeddings from different modalities can be meaningfully compared.

**Inspector** — The modal that opens when you click any item. Shows the item's embedding (truncated preview), its similarity score relative to the current seed, and controls to copy the full embedding vector or set the item as a new seed.

**Item** — Any entry in the library. An item has a type (text, image, or audio), a display name, optionally base64-encoded media data, and a 3072-dimensional embedding vector.

**Lane** — One of the three vertical columns in the main view: Text, Image, or Audio. Each lane shows items of that modality, sorted by similarity to the current seed (or alphabetically when no seed is active).

**Medium match** — A similarity score that meets the medium threshold but not the strong threshold. The threshold varies by modality cross-combination; see [Multimodal search](../concepts/multimodal-search.md#similarity-thresholds) for exact values.

**Modality** — The format of a piece of content: `text`, `image`, or `audio`. Gemini Embedding 2 produces comparable vectors across all three modalities.

**Seed** — The item whose embedding is being used as the search query. Setting a seed re-ranks all items in all three lanes by their similarity to that seed. Cleared with the × button in the active-search pill. Sometimes called "seed item" or "search seed" in the UI.

**Strong match** — A similarity score that meets or exceeds the strong threshold for the given modality combination. Highlighted with a blue border, a "Strong Match" badge, and a scale-up animation. See [Multimodal search](../concepts/multimodal-search.md#similarity-thresholds).

**Vector space** — The 3072-dimensional mathematical space in which all embeddings live. Because Gemini Embedding 2 was trained on all three modalities jointly, a text embedding and an image embedding for the same concept will end up near each other in this space.
