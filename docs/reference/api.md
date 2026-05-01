# API reference

The app exposes one internal API route used by the frontend on startup.

---

## GET /api/dataset

Fetches the pre-built dataset. Downloads 10 images and 10 audio files from Google's static CDN, converts each to base64, and returns them as a JSON array.

**Request:** No parameters, no authentication.

**Response — 200 OK:**

```json
[
  {
    "name": "puppy.png",
    "type": "image",
    "data": "<base64-encoded bytes>",
    "mimeType": "image/png"
  },
  {
    "name": "trees.wav",
    "type": "audio",
    "data": "<base64-encoded bytes>",
    "mimeType": "audio/wav"
  }
]
```

| Field | Type | Description |
|-------|------|-------------|
| `name` | string | Filename from the source URL |
| `type` | `"image"` \| `"audio"` | Media category |
| `data` | string | Base64-encoded file content |
| `mimeType` | string | MIME type from the CDN response `content-type` header, falling back to `image/png` or `audio/wav` |

Files that fail to fetch are silently omitted from the array. The route never returns a partial error for individual files.

**Response — 500:**

```json
{ "error": "Failed to load dataset" }
```

Returned only if the overall handler throws. In practice this means all 20 fetches failed, which indicates a network or CDN problem.

**Source files:**

Images:

```
https://www.gstatic.com/aistudio/starter-apps/multimodal-search/images/puppy.png
https://www.gstatic.com/aistudio/starter-apps/multimodal-search/images/pizza.png
https://www.gstatic.com/aistudio/starter-apps/multimodal-search/images/newyork.png
https://www.gstatic.com/aistudio/starter-apps/multimodal-search/images/mountain.png
https://www.gstatic.com/aistudio/starter-apps/multimodal-search/images/latte.png
https://www.gstatic.com/aistudio/starter-apps/multimodal-search/images/kitten.png
https://www.gstatic.com/aistudio/starter-apps/multimodal-search/images/forest.png
https://www.gstatic.com/aistudio/starter-apps/multimodal-search/images/bird.png
https://www.gstatic.com/aistudio/starter-apps/multimodal-search/images/bananas.png
https://www.gstatic.com/aistudio/starter-apps/multimodal-search/images/apple.png
```

Audio:

```
https://www.gstatic.com/aistudio/starter-apps/multimodal-search/audio/trees.wav
https://www.gstatic.com/aistudio/starter-apps/multimodal-search/audio/traffic.wav
https://www.gstatic.com/aistudio/starter-apps/multimodal-search/audio/pizza_order.wav
https://www.gstatic.com/aistudio/starter-apps/multimodal-search/audio/summit.wav
https://www.gstatic.com/aistudio/starter-apps/multimodal-search/audio/dog.wav
https://www.gstatic.com/aistudio/starter-apps/multimodal-search/audio/coffee_beans.wav
https://www.gstatic.com/aistudio/starter-apps/multimodal-search/audio/cat_purring.wav
https://www.gstatic.com/aistudio/starter-apps/multimodal-search/audio/birds.wav
https://www.gstatic.com/aistudio/starter-apps/multimodal-search/audio/bananas_snack.wav
https://www.gstatic.com/aistudio/starter-apps/multimodal-search/audio/apple_crunch.wav
```

**Implementation:** `app/api/dataset/route.ts`
