# Embedding map

The embedding map is an alternative view to the tri-lane layout. It plots every item as a dot on a 2D canvas, positioned so that semantically similar items land close together. The view is toggled with the grid icon (⊞) in the top-right header, next to "Add New".

**Implementation:** `app/components/EmbeddingMap.tsx`

---

## The problem: 3072 dimensions on a flat screen

Each item in the library has a 3072-dimensional embedding vector. There is no way to directly display 3072 numbers as a position on a 2D screen. To produce meaningful (x, y) coordinates, the app uses PCA — Principal Component Analysis — to compress 3072 dimensions down to 2 while preserving as much structure as possible.

---

## How PCA works

PCA finds the directions in the high-dimensional space along which the data varies the most, then projects every point onto just those directions.

### Step by step

Given 30 items each with a 3072-dimensional embedding:

1. **Stack into a matrix.** Arrange the embeddings as a 30×3072 matrix — one row per item, one column per embedding dimension.

2. **Center the data.** Subtract the mean of each column so the data is centered at the origin. This is required for PCA to work correctly; the `PCA` constructor in `ml-pca` does this automatically.

3. **Find principal components.** Compute the covariance matrix of the centered data, then find its eigenvectors. Each eigenvector is a direction through 3072-dimensional space. The one with the largest eigenvalue (PC1) points in the direction of maximum variance across all items. The second-largest (PC2) is the direction of second-most variance, constrained to be perpendicular to PC1.

4. **Project.** Multiply each item's embedding by the PC1 and PC2 eigenvectors to get a 2D coordinate: `[dot(embedding, PC1), dot(embedding, PC2)]`.

The result is a 30×2 matrix — one (x, y) coordinate per item.

### In code

`app/components/EmbeddingMap.tsx:44–53` does this in two lines using `ml-pca`:

```typescript
const pca = new PCA(matrix);                              // centers + decomposes
const projected = pca.predict(matrix, { nComponents: 2 }); // projects to 2D
const coords = projected.to2DArray();                     // [[x,y], [x,y], ...]
```

The resulting coordinates are then scaled to SVG pixel space with `d3.scaleLinear` at `app/components/EmbeddingMap.tsx:57–64`:

```typescript
const xScale = scaleLinear()
  .domain([Math.min(...allX) - xRange * 0.05, Math.max(...allX) + xRange * 0.05])
  .range([PAD, W - PAD]);
```

---

## What PCA preserves — and what it loses

PCA is a linear projection. It preserves global structure (large-scale groupings and separations) but loses local detail.

| What survives | What is lost |
|--------------|--------------|
| Large clusters that are far apart in the full space | Fine-grained distances within a cluster |
| Items that are genuinely very different from each other | Subtle differences between similar items |
| The direction of maximum variance in the dataset | Information in dimensions 3–3072 |

**Practical consequence:** two items that appear close on the map may not actually have a high cosine similarity score, and two items that score similarly may appear further apart than expected. The map gives intuition about the overall structure of the embedding space, not precision about pairwise distances.

The axes (PC1, PC2) have no human-readable meaning. They are the directions of maximum variance in this specific dataset and will shift if items are added or removed.

---

## Why the clusters appear

In this dataset, image embeddings and text/audio embeddings are encoded with different internal structure by Gemini Embedding 2. That difference is large enough that it dominates the first or second principal component — so images cluster on one side of the canvas and text/audio cluster on the other, with no tuning or labelling required.

Within the text/audio cluster, items about related concepts (animals, food, landscapes) tend to sit near each other because their embeddings share structure in many dimensions, and enough of that structure survives the projection to PC1 and PC2.

---

## How the map updates when a search is active

When a seed is set, the map re-renders with the same PCA coordinates (positions do not change) but new visual styling:

| Visual | Meaning |
|--------|---------|
| Yellow dot with glow rings | The active seed |
| Full opacity + blue ring | Strong match (meets the same threshold as the lane view) |
| Medium opacity | Medium match |
| Very faded (≈12% opacity) | Below significance threshold, when any significant match exists |
| Similarity % label | Shown permanently on strong matches, on hover for others |

The seed dot is a separate computation. If the seed is an external query (text typed in the search bar, or an uploaded file not already in the dataset), it is appended to the PCA matrix as an extra row before projection, so it lands in the same coordinate space as the dataset items.

---

## Interaction

| Action | Result |
|--------|--------|
| Hover a dot | Shows item name below the dot |
| Click a dot | Opens the item inspector modal (same as clicking a card in lane view) |
| Toggle ≡ (list icon) | Switch back to tri-lane view; search state is preserved |

---

## Why not t-SNE instead of PCA?

t-SNE is an alternative dimensionality reduction method that preserves local neighbourhood relationships more faithfully than PCA. Items that are near each other in the full 3072-dimensional space will appear near each other on a t-SNE map, even if they are not in the direction of global maximum variance.

The tradeoff is cost: t-SNE is an iterative algorithm that runs in O(n² log n) time and typically takes several seconds for datasets of this size. PCA runs in O(n · d²) time and completes in milliseconds, which is why it can recompute on every render as items are added or the seed changes.

For a static dataset where the map doesn't need to update in real time, t-SNE would produce a more accurate neighbourhood picture. For this interactive app, PCA is the right choice.

---

## Related docs

- [Embeddings](embeddings.md) — what the 3072-dim vectors represent and how cosine similarity works
- [Multimodal search](multimodal-search.md) — the tri-lane view and similarity thresholds
- [Gemini Embedding 2](gemini-embedding-2.md) — how the model produces the vectors being plotted
