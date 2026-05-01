# Multimodal Search

A Next.js app that demonstrates cross-modal semantic search using Google's Gemini Embedding 2 model. Type a word, upload an image, or upload an audio clip — the app finds conceptually similar items across all three content types simultaneously.

---

## Documentation

| Section | What's inside |
|---------|--------------|
| [Overview](overview/what-is-this.md) | Mental model, how it works, scope |
| [Key Concepts](overview/key-concepts.md) | Glossary: embedding, cosine similarity, seed, modality |
| [Prerequisites](getting-started/prerequisites.md) | Node.js, Gemini API key |
| [Quickstart](getting-started/quickstart.md) | Running locally in under 5 minutes |
| [Gemini Embedding 2](concepts/gemini-embedding-2.md) | Role of the model in this project, with code references |
| [Embeddings](concepts/embeddings.md) | How embeddings and cosine similarity work |
| [Multimodal search](concepts/multimodal-search.md) | Tri-lane layout, similarity thresholds, item lifecycle |
| [Embedding map](concepts/embedding-map.md) | 2D scatter plot view: how PCA projects 3072 dims to screen |
| [API reference](reference/api.md) | `GET /api/dataset` endpoint |
| [Configuration reference](reference/configuration.md) | Environment variables, file constraints |
| [System design](architecture/system-design.md) | Component map, data flows, key decisions |
| [Troubleshooting](troubleshooting/common-issues.md) | Common failures and exact fixes |

> **New here?** Start with [what is this](overview/what-is-this.md), then follow the [quickstart](getting-started/quickstart.md).
