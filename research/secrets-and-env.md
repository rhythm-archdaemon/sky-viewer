# Secrets and environment

- Real values live only in `sky-viewer/.env` (gitignored). `.env.example` holds names and placeholders only.
- `ELEVENLABS_API` and `MONGODB_URI` are server-side only. Never prefix a secret with `VITE_`, because Vite bundles those into the browser JavaScript.
- MongoDB: **Atlas** (`mongodb+srv://…`). Allow the dev machine's IP under Network Access, and use a database user with least privilege on the `sky_viewer` DB.
- The ElevenLabs key was pasted in plaintext on the Notion "Sources Lists" page. Rotate it and remove it from Notion.
