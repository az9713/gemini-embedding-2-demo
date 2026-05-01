# What is Multimodal Search?

A browser-based playground that lets you search a mixed-media library using any kind of input — text, image, or audio — and see conceptually similar items ranked across all three formats at once.

## The problem it solves

Traditional keyword search only finds items that share words. A query for "cat" won't match a photo of a kitten or a recording of purring — even though those things are conceptually related. Multimodal embeddings solve this by converting every item, regardless of format, into a vector in the same shared semantic space. Similar concepts cluster together regardless of their original format.

## How it works

When the app starts, it fetches a pre-built dataset of 10 images and 10 audio files from Google's CDN and generates 3072-dimensional embedding vectors for each, along with 10 built-in text phrases. Everything is stored in browser memory.

When you search, the app converts your query into an embedding using the same model, then ranks all items by their cosine similarity to your query. Items are displayed in three side-by-side lanes — Text, Image, Audio — sorted from most to least similar.

```
  User input (text / image / audio)
         │
         ▼
  Gemini Embedding 2 API  ──►  3072-dim vector  ("seed embedding")
         │
         ▼
  Cosine similarity  vs.  every item's stored embedding
         │
         ▼
  Three ranked lanes: Text │ Image │ Audio
```

## How the pieces fit together

A typical search flow:

1. You type "kitten" in the search bar and press Enter.
2. The browser calls the Gemini API (`gemini-embedding-2-preview`) with your text.
3. The API returns a 3072-dimensional float array — the semantic fingerprint of "kitten".
4. The app runs cosine similarity between that vector and every stored embedding.
5. Items are re-sorted in each lane. Strong matches (≥ 60% similarity for text-to-text) get highlighted in blue; weak matches fade out.
6. You click any item to open the inspector, which shows the truncated embedding vector and the exact similarity score.

## What this is not

- **Not a production search engine.** There is no database, no indexing, and no persistence. All embeddings live in memory and reset on page refresh.
- **Not a video or PDF search tool.** The Gemini Embedding 2 model supports both, but this app only implements text, image, and audio.
- **Not a server-side search API.** Embedding generation runs in the browser using a public API key. Do not use this architecture for production workloads.
