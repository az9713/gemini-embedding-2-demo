# Multimodal search

The app has two views, switchable with the List/Grid toggle (≡ / ⊞) in the top-right header:

- **Lane view** (default) — three vertical columns sorted by similarity score
- **Embedding map** — a 2D scatter plot where position reflects semantic similarity via PCA

This doc covers the lane view. See [Embedding map](embedding-map.md) for the scatter plot and the PCA explanation behind it.

The lane view organizes items into three columns (Text, Image, Audio) and re-ranks them in real time when a search seed is set.

## The tri-lane layout

Three lanes display simultaneously so you can see cross-modal matches at a glance. When no seed is active, items are shown in the order they were added (newest first). When a seed is active, items are sorted by cosine similarity score, descending, with a maximum of 20 items per lane.

Items below all significance thresholds are faded to 40–50% opacity when any significant match exists, pushing attention toward the relevant results.

## Setting a seed

Three ways to set a search seed:

1. **Text search** — Type in the search bar and press Enter, or click one of the suggestion chips (`cat`, `food`, `city`).
2. **File upload search** — Click the image or audio icon in the search bar to upload a file and use it as the seed.
3. **From inspector** — Click any item, then click "Set as Search Seed" in the inspector modal.

The active seed appears as a pill below the search bar labeled "Active Search:" with an × to clear it.

## Similarity thresholds

Thresholds are asymmetric and depend on the combination of seed modality and item modality.

| Seed type | Item type | Strong match | Medium match |
|-----------|-----------|-------------|--------------|
| Text | Text | ≥ 0.60 | ≥ 0.55 |
| Text | Image | ≥ 0.35 | ≥ 0.30 |
| Text | Audio | ≥ 0.60 | ≥ 0.55 |
| Image | Image | ≥ 0.75 | ≥ 0.70 |
| Image | Text | ≥ 0.35 | ≥ 0.30 |
| Image | Audio | ≥ 0.35 | ≥ 0.30 |
| Audio | Text | ≥ 0.60 | ≥ 0.55 |
| Audio | Image | ≥ 0.35 | ≥ 0.30 |
| Audio | Audio | ≥ 0.60 | ≥ 0.55 |

Cross-modal thresholds (text↔image, text↔audio, image↔audio) are lower because the model encodes different formats with different densities of information, causing naturally lower raw similarity scores even for conceptually identical items.

## Adding items

Click **Add New** in the header to open the Add New Embedding modal. Three options:

1. **Text** — Type a phrase and click Add or press Enter. The phrase is embedded and added to the Text lane.
2. **Image upload** — Upload a JPG or PNG. Embedded and added to the Image lane.
3. **Audio upload** — Upload an MP3 or WAV (max 80 seconds). Embedded and added to the Audio lane.

Added items persist for the current session. Refreshing the page resets to the original 30-item dataset.

## File constraints

| Format | Accepted MIME types | Additional limits |
|--------|---------------------|-------------------|
| Image | `image/jpeg`, `image/png` | None |
| Audio | `audio/mpeg`, `audio/wav`, `audio/mp3`, `audio/x-wav` | Max 80 seconds |
| All | — | Max 8192 input tokens per request |

## Deleting items

Hover over any item card and click the trash icon to remove it. If the deleted item was the active seed, the seed is also cleared.

## The item inspector

Click any item to open the inspector modal. It shows:

| Field | Description |
|-------|-------------|
| Preview | Text quote, image thumbnail, or audio player |
| Similarity context | Percentage match and explanation (only when a seed is active) |
| Embedding vector | Truncated preview of the 3072-dim vector with copy button |
| Modality | `text`, `image`, or `audio` |
| ID | Abbreviated item ID |

The "Set as Search Seed" button at the bottom sets the inspected item as the new seed and closes the modal.
