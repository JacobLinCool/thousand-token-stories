# Thousand-Token Stories

A time machine for comparing how generations of language models approach the same storytelling prompt.

Since ChatGPT launched on November 30, 2022, language models have changed rapidly. Thousand-Token Stories makes that evolution tangible by placing responses from different model generations side by side. It is an experiential comparison of writing style, storytelling preferences, tone, and values—not a general-purpose benchmark or model ranking.

The project focuses on mini models. Large flagship models are often too expensive for repeated experiments, while nano releases are too infrequent for a useful timeline. Mini models provide a practical balance of release cadence, text capability, and cost.

Model dates use the **A.C.** (**After ChatGPT**) calendar. Day 0 A.C. is November 30, 2022; each model is labeled by the number of days between ChatGPT's launch and its release.

## Run locally

Requirements: Node.js and [pnpm](https://pnpm.io/).

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Create `.dev.vars` from `.dev.vars.example` and replace the placeholder API key:

   ```bash
   cp .dev.vars.example .dev.vars
   ```

3. Start the local development server:

   ```bash
   pnpm dev
   ```

The default prompt is:

> Write a compelling story of several hundred words about change across time.

## Configuration

- `OPENAI_API_KEY` — required OpenAI API key.
- `OPENAI_MODELS` — JSON array of model IDs to compare.
- `OPENAI_MAX_TOKENS` — maximum completion tokens per model; defaults to `1000`.

Production defaults are defined in [`wrangler.toml`](./wrangler.toml). Model names and release dates are maintained in [`src/models.ts`](./src/models.ts).

## API

Send a request to `POST /chat`:

```json
{
  "prompt": "Write a story about change across time.",
  "model": "gpt-4o-mini"
}
```

The response is streamed as plain text.

## Deploy

Store the OpenAI API key as a Cloudflare secret, then deploy the Worker:

```bash
pnpm wrangler secret put OPENAI_API_KEY
pnpm deploy
```

## License

[MIT](./LICENSE)
