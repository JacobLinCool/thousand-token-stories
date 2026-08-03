# Thousand-Token Stories (Cloudflare Worker + TypeScript)

## Setup with pnpm

1. Install dependencies

```bash
pnpm install
```

2. Set the OpenAI API key as a secret for deployment

```bash
pnpm wrangler secret put OPENAI_API_KEY
```

3. (Optional) Set local dev env file

```bash
echo 'OPENAI_API_KEY=your-openai-key' > .dev.vars
echo 'OPENAI_MODELS=["gpt-4o-mini", "gpt-4.1-nano"]' >> .dev.vars
```

4. Run locally

```bash
pnpm dev
```

5. (Optional) Type-check locally

```bash
pnpm typecheck
```

6. Deploy

```bash
pnpm deploy
```

## Web UI

- Open `https://<your-worker-domain>/`
- The prompt input is centered, rounded, max 150 characters, and defaults to:
  - `Write a compelling story of several hundred words about change across time.`
- An output panel is rendered for each configured model under the input.
- Each panel streams the output from its corresponding model.

## API

- Endpoint: `POST /chat`
- Body:

```json
{
  "prompt": "Tell me a 1000-token story",
  "model": "gpt-4o-mini"
}
```

- OpenAI requests use `max_completion_tokens = 1000` by default.
  Override it in `wrangler.toml` with `OPENAI_MAX_TOKENS`.
- Models are configured with `OPENAI_MODELS` (array). Default in `wrangler.toml`:
  - `OPENAI_MODELS = '["gpt-5.6-terra", "gpt-5.4-mini", "gpt-5-mini", "gpt-4.1-mini", "gpt-4o-mini", "o3-mini", "o4-mini"]'`

### Configuring models

- In Cloudflare production, `OPENAI_MODELS` is set in `wrangler.toml` as a JSON-like array string.
- In local dev, put this key in `.dev.vars`.
