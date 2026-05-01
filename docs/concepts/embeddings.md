# Embeddings

An embedding is a fixed-size array of floating-point numbers that encodes the semantic meaning of a piece of content. This app uses 3072-dimensional embeddings produced by the Gemini Embedding 2 model.

## Why embeddings exist

Traditional search matches exact strings. "Puppy" won't find "dog", and text won't find images. Embeddings solve this by projecting content into a shared vector space where semantically similar things — regardless of format — end up close to each other geometrically.

Gemini Embedding 2 was trained on text, images, and audio jointly. As a result, a text embedding for "coffee" will be close to an image embedding of a latte, and an audio embedding of a coffee grinder sound — all in the same 3072-dimensional space.

## How cosine similarity works

Given two embedding vectors A and B, cosine similarity is:

```
similarity = (A · B) / (|A| × |B|)
```

Where `·` is the dot product and `|A|` is the magnitude of A. The result is always between −1 and 1:

| Score | Meaning |
|-------|---------|
| 1.0 | Identical |
| 0.7–0.9 | Very similar |
| 0.5–0.7 | Related |
| 0.3–0.5 | Loosely related |
| < 0.3 | Unrelated |
| −1.0 | Opposite |

The app displays scores multiplied by 100 as "X% Match".

Cosine similarity measures angular distance, not Euclidean distance. This makes it robust to differences in vector magnitude, which occur naturally when comparing short vs. long text or different media types.

## Cross-modal similarity

Scores between different modalities tend to be lower than within-modality scores, even for conceptually identical content. This is expected: an image of a dog and the text "dog" are semantically related but encoded differently in the model's latent space. The app accounts for this by using lower similarity thresholds for cross-modal comparisons. See [Similarity thresholds](multimodal-search.md#similarity-thresholds).

## The embedding function

`lib/embeddings.ts` exports three functions:

| Function | Purpose |
|----------|---------|
| `getEmbedding(input)` | Single item: text string or `MultimodalPart[]` array |
| `getBatchEmbeddings(inputs)` | Multiple items in one API call (more efficient) |
| `cosineSimilarity(vecA, vecB)` | Pure computation, no API call |

`getBatchEmbeddings` is used at startup to embed all 30 dataset items in one request. `getEmbedding` is used for each user-submitted search or new item.

## Embedding dimensions

The model returns 3072-dimensional vectors. The inspector shows the first 4 and last 4 values as a preview:

```
[0.0421, -0.0183, 0.0974, 0.0331 ... -0.0129, 0.0882, -0.0451, 0.0663]
```

Copy the full vector with the copy button in the inspector.
