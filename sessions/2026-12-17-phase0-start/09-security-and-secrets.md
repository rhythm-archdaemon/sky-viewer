# 09 · Security and secrets

## Findings
- The **Notion "Sources Lists" page contains a plaintext ElevenLabs API key.** It was not copied into any file. **Action:** rotate the key and remove it from Notion.
- An `ELEVENLABS_API=` line appeared in `.env.example` (a committed file). Its value was empty, so nothing leaked. The example was kept as a blank placeholder, and the variable was added to `.env`. **Its value is still empty in `.env`**, so the key needs to be added there.

## Rules now in place
- Real values only in `sky-viewer/.env` (gitignored; verified with `git check-ignore`).
- `.env.example` holds names and placeholders only.
- No `VITE_` prefix on secrets, since Vite bundles those into the browser.
- MongoDB Atlas: least-privilege DB user and an IP allowlist.
- Precise user location stays on the device; geolocation is only used on request.

## Git identity
- The repo-local identity is now `niraulasaurav2 <niraulasaurav2@gmail.com>`.
- The first pushed commit (`2b7f126`) had the wrong author email. With the user's approval it was amended and force-pushed with lease; `master` is now `da7be82`, authored by niraulasaurav2.
