# The role of Gemini Embedding 2

Gemini Embedding 2 (`gemini-embedding-2-preview`) is the only model this app calls. It does one thing: convert any piece of content — a word, a sentence, a JPEG, or a WAV file — into a 3072-dimensional vector. Everything the UI does (ranking, highlighting, similarity scores) is arithmetic on those vectors after the model has already returned.

---

## The single API call the whole app depends on

All model interaction flows through one endpoint: `embedContent`. It accepts a `contents` array where each element can contain text parts, inline image data, or inline audio data, and returns a matching array of embedding vectors.

The wrapper in [`lib/embeddings.ts:24–27`](../lib/embeddings.ts) makes this call:

```typescript
const response = await ai.models.embedContent({
  model: multimodalModel,       // "gemini-embedding-2-preview"
  contents: [{ parts }],
});
```

`parts` is either `[{ text: "kitten" }]` for a text input, or `[{ inlineData: { data: "<base64>", mimeType: "image/png" } }]` for a media file. Same call, different shape. The model handles both identically from the caller's perspective.

The return value is used at [`lib/embeddings.ts:29–31`](../lib/embeddings.ts):

```typescript
const values = response.embeddings?.[0]?.values;
```

`values` is an array of 3072 floating-point numbers. That array is stored on the item and never changes.

---

## How the API client is initialized

[`lib/embeddings.ts:3`](../lib/embeddings.ts) constructs the client once at module load:

```typescript
const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY! });
```

This runs in the browser. The `NEXT_PUBLIC_` prefix causes Next.js to inline the key value into the browser bundle at build time. Every subsequent call to `getEmbedding` or `getBatchEmbeddings` reuses this single client instance.

---

## Startup: one batch call for 30 items

The most expensive interaction with the model happens once, when the page first loads. [`app/page.tsx:97–146`](../app/page.tsx) runs `init()`, which builds a mixed array of text strings and media parts:

```typescript
// app/page.tsx:104–113
const multimodalItems: (string | MultimodalPart[])[] = [
  ...examples,          // 10 text strings
  ...datasetFiles.map((file: any) => ([{
    inlineData: {
      data: file.data,       // base64 bytes fetched from the CDN
      mimeType: file.mimeType
    }
  }]))                  // 20 media files (10 images + 10 audio)
];
```

That array is passed to [`getBatchEmbeddings`](../lib/embeddings.ts) at [`app/page.tsx:114`](../app/page.tsx):

```typescript
const embeddings = await getBatchEmbeddings(multimodalItems);
```

`getBatchEmbeddings` ([`lib/embeddings.ts:40–58`](../lib/embeddings.ts)) maps each input to a `{ parts }` content object and sends all 30 in a single `embedContent` request:

```typescript
const response = await ai.models.embedContent({
  model: multimodalModel,
  contents: inputs.map(input => {
    const parts = typeof input === 'string' ? [{ text: input }] : input;
    return { parts };
  }),
});
```

The API returns 30 embeddings in the same order. Batching matters here: one network round-trip instead of 30.

---

## Per-search: one call per query

When you type in the search bar and press Enter, [`app/page.tsx:148–168`](../app/page.tsx) calls `handleTextSearch`, which calls `getEmbedding` ([`lib/embeddings.ts:13–38`](../lib/embeddings.ts)) with the query string:

```typescript
// app/page.tsx:153–154
const embedding = await getEmbedding(query);
```

The returned vector is stored as the `seedItem` — not in the main `items[]` array. This distinction matters: the seed is the query, not a dataset entry.

For file uploads, [`app/page.tsx:254–261`](../app/page.tsx) reads the file as base64 and wraps it in the same `inlineData` shape:

```typescript
const multimodalInput: MultimodalPart[] = [{
  inlineData: {
    data: base64,
    mimeType: file.type
  }
}];
const embedding = await getEmbedding(multimodalInput);
```

The model receives bytes, not a file path or URL. The browser converts the file to base64, and the SDK sends it inline in the request body. For images and audio the model extracts semantic features from the raw content, not from a filename or tag.

---

## Embedding images, audio, and video

The model's defining capability is that it embeds all three media types into the same vector space as text. A text embedding and an image embedding for the same concept end up close together in that space — not because the app does anything to bridge them, but because the model was trained on text, images, and audio jointly.

### The `MultimodalPart` type

[`lib/embeddings.ts:5–11`](../lib/embeddings.ts) defines the shape that the app uses to pass any kind of content to the model:

```typescript
export interface MultimodalPart {
  text?: string;
  inlineData?: {
    data: string;    // base64-encoded file content
    mimeType: string;
  };
}
```

A text input uses the `text` field. An image or audio input uses `inlineData`. A single `parts` array could theoretically combine both (e.g. an image captioning task), but in this app each item is always one or the other.

### Images

The app accepts JPEG and PNG. File type is validated before the model is called, at [`app/page.tsx:200–206`](../app/page.tsx):

```typescript
const allowedImageTypes = ['image/jpeg', 'image/png'];
if (type === 'image' && !allowedImageTypes.includes(file.type)) {
  setFileError("Unsupported image type. Please use JPG or PNG.");
  return;
}
```

The image is then read as base64 by a `FileReader` at [`app/page.tsx:244–250`](../app/page.tsx):

```typescript
const reader = new FileReader();
reader.onload = () => {
  const result = reader.result as string;
  resolve(result.split(',')[1]);   // strip the data: URI prefix, keep only the base64 payload
};
reader.readAsDataURL(file);
```

That base64 string is placed in `inlineData.data`, and `file.type` (`image/jpeg` or `image/png`) goes into `inlineData.mimeType`. The model receives the raw pixel data and returns a 3072-dimensional vector encoding the visual content of the image — objects, scenes, colors, and spatial relationships — in the same space as text.

The dataset images are handled identically at startup. [`app/api/dataset/route.ts:31–34`](../app/api/dataset/route.ts) fetches each image from the CDN and converts it server-side:

```typescript
const buffer = await res.arrayBuffer();
const base64 = Buffer.from(buffer).toString('base64');
```

That base64 value travels in the `/api/dataset` JSON response and is passed directly into `inlineData` at [`app/page.tsx:107–110`](../app/page.tsx).

### Audio

Audio follows the same `inlineData` path as images, with two additional constraints enforced before the model is called.

File type is validated at [`app/page.tsx:202–209`](../app/page.tsx):

```typescript
const allowedAudioTypes = ['audio/mpeg', 'audio/wav', 'audio/mp3', 'audio/x-wav'];
if (type === 'audio' && !allowedAudioTypes.includes(file.type)) {
  setFileError("Unsupported audio type. Please use MP3 or WAV.");
  return;
}
```

Duration is checked at [`app/page.tsx:215–239`](../app/page.tsx) by constructing a temporary `Audio` element and reading its `duration` property before the file is sent anywhere:

```typescript
const audio = new Audio();
audio.src = URL.createObjectURL(file);
audio.onloadedmetadata = () => {
  URL.revokeObjectURL(audio.src);
  resolve(null);
};
// ...
if (audio.duration > 80) {
  setFileError("Audio files must be shorter than 80 seconds.");
  return;
}
```

The 80-second limit reflects the Gemini API's 8192-token input cap. Audio is tokenized internally by the model, and longer clips exhaust the budget.

After both checks pass, the file is read as base64 and sent as `inlineData` with the audio MIME type. The model receives the waveform data and returns a 3072-dimensional vector encoding the semantic content of the audio — spoken words, environmental sounds, musical qualities — in the same space as text and images.

### Video

Gemini Embedding 2 supports video, but **this app does not implement it**. The About modal lists Video as a greyed-out unsupported type, and there is no file-input path, MIME validation, or upload handler for video anywhere in the codebase. Adding video support would require the same `inlineData` pattern used for images and audio, with the appropriate video MIME type.

### Why cross-modal comparison works at all

All three media types end up in the same 3072-dimensional space because the model was trained on paired and related examples across modalities — text descriptions alongside the images and audio they describe. The training objective pushes representations for semantically related content together regardless of format. This is why searching for the text "coffee" surfaces the latte image and the coffee-grinding audio clip: all three map to nearby points in the vector space, and cosine similarity detects that proximity.

The app does nothing to normalize or align embeddings after receiving them. The cross-modal comparability is entirely a property of the model.

---

## What the model returns and how it is used

Each embedding is 3072 floats. Two embeddings can be compared with cosine similarity, which the app computes locally without any further model call. [`lib/embeddings.ts:62–74`](../lib/embeddings.ts):

```typescript
export function cosineSimilarity(vecA, vecB) {
  let dotProduct = 0, normA = 0, normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}
```

This runs synchronously in the browser on every re-render where the seed changes. At 3072 dimensions and ~30 items it is negligible cost.

The score feeds directly into the UI. [`app/page.tsx:339–349`](../app/page.tsx) classifies each item as a strong match, medium match, or neither:

```typescript
const isStrongMatch = (item) => {
  let threshold = 0.60;
  if (seedItem?.type === 'image') {
    threshold = item.type === 'image' ? 0.75 : 0.35;
  } else {
    threshold = item.type === 'image' ? 0.35 : 0.60;
  }
  return item.similarity >= threshold;
};
```

The asymmetric thresholds exist because the model assigns lower raw similarity scores to cross-modal comparisons (text vs. image, image vs. audio) even when the content is conceptually identical. See [Cross-modal similarity](embeddings.md#cross-modal-similarity) for detail.

---

## What the model is not doing

The model has no role in:

- Fetching or serving media files (that is [`app/api/dataset/route.ts`](../app/api/dataset/route.ts))
- Rendering images or playing audio (that is the React UI in `app/page.tsx`)
- Deciding similarity thresholds (those are hard-coded in `app/page.tsx`)
- Storing or persisting anything (all state lives in React memory)

The model is called exactly twice per session in the typical flow: once at startup (batch), once per search. If you add items without searching, each addition triggers one more single-item call.

---

## Related docs

- [Embeddings](embeddings.md) — how cosine similarity works, what 3072 dimensions means
- [Multimodal search](multimodal-search.md) — how the UI uses similarity scores
- [Configuration reference](../reference/configuration.md) — model ID, API key setup
- [API reference](../reference/api.md) — the `/api/dataset` route that supplies media to embed
