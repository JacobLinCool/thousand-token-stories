import modelMetadata from "./models";

const OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";
const DEFAULT_MODEL = "gpt-4o-mini";
const DEFAULT_MAX_TOKENS = 1000;
const DEFAULT_PROMPT = "Write a compelling story of several hundred words about change across time.";
const CHATGPT_BIRTH_DATE = Date.UTC(2022, 10, 30);
const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

type Env = {
  OPENAI_API_KEY: string;
  OPENAI_MAX_TOKENS?: string;
  OPENAI_MODELS?: string | string[];
};

type ChatRequest = {
  prompt?: string;
  model?: string;
};

type OpenAIChatRequest = {
  model: string;
  messages: [{ role: "user"; content: string }];
  max_completion_tokens: number;
  stream: true;
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type, authorization",
};

const normalizeStringArray = (raw: unknown, fallback: string[]): string[] => {
  const dedupe = (values: string[]): string[] => {
    const seen = new Set<string>();
    return values.filter((value) => {
      if (seen.has(value)) {
        return false;
      }
      seen.add(value);
      return true;
    });
  };

  if (Array.isArray(raw)) {
    const fromArray = raw
      .map((value) => (typeof value === "string" ? value.trim() : ""))
      .filter((value) => value.length > 0);
    return fromArray.length > 0 ? dedupe(fromArray) : fallback;
  }

  if (typeof raw !== "string") {
    return fallback;
  }

  try {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        const fromParsed = parsed
          .map((value) => (typeof value === "string" ? value.trim() : ""))
          .filter((value) => value.length > 0);
        return fromParsed.length > 0 ? dedupe(fromParsed) : fallback;
      }
  } catch {
    // ignore and fall back to CSV parsing
  }

  const csvValues = raw
    .split(",")
    .map((value) => value.trim())
    .filter((value) => value.length > 0);
  return csvValues.length > 0 ? dedupe(csvValues) : fallback;
};

const getModelDisplayName = (modelId: string): string =>
  modelMetadata.find((model) => model.modelId === modelId)?.displayName ?? modelId;

const getModelReleaseDate = (modelId: string): string =>
  modelMetadata.find((model) => model.modelId === modelId)?.releaseDate ?? "";

const getDaysAfterChatGPT = (modelId: string): number => {
  const releaseDate = getModelReleaseDate(modelId);
  return Math.round(
    (Date.parse(`${releaseDate}T00:00:00Z`) - CHATGPT_BIRTH_DATE) / MILLISECONDS_PER_DAY
  );
};

const getConfiguredModels = (env: Env): string[] =>
  normalizeStringArray(env.OPENAI_MODELS, [DEFAULT_MODEL]).sort((left, right) =>
    getModelReleaseDate(right).localeCompare(getModelReleaseDate(left))
  );

const htmlEscape = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const renderPage = (models: string[]): string => {
  const outputBlocks = models
    .map(
      (model) => `
      <section class="model-block">
        <h3>${htmlEscape(getModelDisplayName(model))} <span class="release-date">(${getDaysAfterChatGPT(model)} A.C.)</span></h3>
        <article
          class="result markdown-output"
          data-model="${htmlEscape(model)}"
          aria-label="Story output for ${htmlEscape(model)}"
          aria-live="polite"
          data-placeholder="Output..."
        ></article>
        <dl class="stats" aria-label="Story statistics">
          <div class="stat">
            <dt>Words</dt>
            <dd data-stat="words">0</dd>
          </div>
          <div class="stat">
            <dt>Unique</dt>
            <dd data-stat="unique-words">0</dd>
          </div>
          <div class="stat">
            <dt>Characters</dt>
            <dd data-stat="characters">0</dd>
          </div>
          <div class="stat">
            <dt>Sentences</dt>
            <dd data-stat="sentences">0</dd>
          </div>
        </dl>
      </section>`
    )
    .join("");

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Thousand-Token Stories</title>
    <style>
      :root {
        font-family: "Avenir Next", Avenir, "Segoe UI", sans-serif;
        color: #2e3440;
        background: #eceff4;
        --polar-night: #2e3440;
        --polar-night-soft: #3b4252;
        --snow-storm: #e5e9f0;
        --frost-blue: #88c0d0;
        --frost-dark: #5e81ac;
      }

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        background:
          radial-gradient(circle at 12% 10%, rgba(136, 192, 208, 0.36), transparent 30%),
          radial-gradient(circle at 88% 90%, rgba(94, 129, 172, 0.22), transparent 32%),
          #eceff4;
      }

      .container {
        width: min(1400px, calc(100% - 2rem));
      }

      .card {
        padding: 1.25rem 0;
      }

      h1 {
        margin: 0;
        text-align: center;
        font-size: 1.45rem;
        color: var(--polar-night);
      }

      .hint {
        text-align: center;
        color: #5e6778;
        margin: 0.35rem 0 1rem;
        font-size: 0.95rem;
      }

      form {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 0.8rem;
      }

      input {
        flex: 1;
        min-width: 0;
        width: 100%;
        min-height: 48px;
        border-radius: 999px;
        border: 1px solid #c7cedb;
        padding: 0.7rem 1rem;
        outline: none;
        font-size: 1rem;
        color: var(--polar-night);
        background: var(--snow-storm);
        transition: border-color 160ms ease, box-shadow 160ms ease, background 160ms ease;
      }

      input:focus {
        border-color: var(--frost-dark);
        background: #f4f6f9;
      }

      button {
        width: 160px;
        height: 48px;
        border-radius: 999px;
        border: none;
        color: #eceff4;
        background: var(--frost-dark);
        cursor: pointer;
        font-weight: 700;
        transition: background 160ms ease, transform 160ms ease;
      }

      button:hover:not([disabled]) {
        background: #4c6a91;
        transform: translateY(-1px);
      }

      button[disabled] {
        opacity: 0.65;
        cursor: not-allowed;
      }

      .results {
        margin-top: 1rem;
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(360px, 1fr));
        gap: 1.1rem;
      }

      .model-block {
        min-width: 0;
      }

      .project-intro {
        min-width: 0;
      }

      .project-intro.full-row {
        grid-column: 1 / -1;
      }

      .project-intro h3 {
        margin: 0 0 0.45rem;
        font-size: 0.95rem;
        color: var(--polar-night-soft);
      }

      .project-intro-content {
        min-height: 360px;
        max-height: 560px;
        overflow: auto;
        border-radius: 16px;
        border: 1px solid #c7cedb;
        padding: 1.1rem 1.2rem;
        background: rgba(248, 249, 251, 0.72);
      }

      .project-intro-content p {
        margin: 0;
        color: #5e6778;
        line-height: 1.55;
      }

      .project-intro-content p + p {
        margin-top: 0.85rem;
      }

      .project-intro-content a {
        color: var(--frost-dark);
        font-weight: 600;
        text-underline-offset: 0.18em;
      }

      .project-intro-content a:hover {
        color: #4c6a91;
      }

      .model-block h3 {
        margin: 0 0 0.45rem;
        font-size: 0.95rem;
        color: var(--polar-night-soft);
      }

      .release-date {
        color: #8b94a5;
        font-weight: 500;
      }

      .markdown-output {
        width: 100%;
        min-height: 360px;
        max-height: 560px;
        overflow: auto;
        border-radius: 16px;
        border: 1px solid #c7cedb;
        padding: 0.95rem 1rem;
        line-height: 1.45;
        font-size: 1rem;
        color: var(--polar-night);
        background: #f8f9fb;
      }

      .markdown-output:empty::before {
        content: attr(data-placeholder);
        color: #8b94a5;
      }

      .markdown-output > :first-child {
        margin-top: 0;
      }

      .markdown-output > :last-child {
        margin-bottom: 0;
      }

      .markdown-output h1,
      .markdown-output h2,
      .markdown-output h3,
      .markdown-output h4,
      .markdown-output h5,
      .markdown-output h6 {
        line-height: 1.2;
        margin: 0.9rem 0 0.55rem;
      }

      .markdown-output p {
        margin: 0 0 0.85rem;
      }

      .markdown-output ul,
      .markdown-output ol {
        margin: 0 0 0.85rem;
        padding-left: 1.4rem;
      }

      .markdown-output blockquote {
        margin: 0 0 0.85rem;
        border-left: 3px solid var(--frost-blue);
        padding-left: 0.85rem;
        color: #5e6778;
      }

      .markdown-output code {
        border-radius: 4px;
        padding: 0.1rem 0.3rem;
        background: var(--snow-storm);
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        font-size: 0.9em;
      }

      .markdown-output pre {
        overflow-x: auto;
        margin: 0 0 0.85rem;
        border-radius: 8px;
        padding: 0.8rem;
        background: var(--snow-storm);
      }

      .markdown-output pre code {
        padding: 0;
        background: transparent;
      }

      .markdown-output a {
        color: var(--frost-dark);
      }

      .stats {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 0.55rem;
        margin: 0.65rem 0 0;
        padding: 0.65rem 0.75rem;
        border: 1px solid #d6dce6;
        border-radius: 12px;
        background: var(--snow-storm);
      }

      .stat {
        min-width: 0;
      }

      .stat dt {
        overflow: hidden;
        color: #7b8494;
        font-size: 0.7rem;
        text-overflow: ellipsis;
        text-transform: uppercase;
        white-space: nowrap;
      }

      .stat dd {
        margin: 0.15rem 0 0;
        color: var(--polar-night-soft);
        font-size: 0.95rem;
        font-weight: 700;
      }

      .streaming-cursor {
        display: inline-block;
        margin-left: 0.15rem;
        color: var(--frost-dark);
        animation: blink 0.9s steps(2, start) infinite;
      }

      @keyframes blink {
        50% {
          opacity: 0;
        }
      }

      @media (max-width: 560px) {
        form {
          flex-direction: column;
          align-items: stretch;
        }

        button {
          width: 100%;
        }

        .stats {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
    </style>
  </head>
  <body>
    <main class="container">
      <section class="card">
        <h1>Thousand-Token Stories</h1>
        <p class="hint">Write a short prompt, then see how models have advanced over time.</p>
        <form id="story-form">
          <input
            id="prompt-input"
            maxlength="150"
            value="${DEFAULT_PROMPT}"
            placeholder="Write your prompt"
          />
          <button id="submit-btn" type="submit">Generate</button>
        </form>
        <section class="results" id="results">
          ${outputBlocks}
          <section class="project-intro" id="project-intro">
            <h3>About this project</h3>
            <article class="project-intro-content">
              <p>Since ChatGPT was released on November 30, 2022, language models have evolved at a remarkable pace. Thousand-Token Stories is a small time machine for experiencing that evolution: give models from different eras the same simple task—such as writing a short story—and compare what they produce.</p>
              <p>This is not a general-purpose benchmark, nor is it intended to rank models by overall capability. Instead, it offers a quick, tangible way to explore how their responses have changed over time, including shifts in writing style, storytelling preferences, tone, and the values reflected in their answers.</p>
              <p><strong>Why focus on mini models?</strong> Large flagship models are expensive and often more capable than an individual needs for everyday text tasks. Nano models cost less, but new ones appear too infrequently to form a useful timeline across model generations. Mini models offer a practical middle ground: they are released often enough for meaningful comparisons, capable enough to serve as everyday workhorses for text, and affordable enough to run repeatedly.</p>
              <p>Model dates use the <strong>A.C.</strong> calendar, short for <strong>After ChatGPT</strong>. Day 0 A.C. is November 30, 2022, and each model is labeled by the number of days between ChatGPT's release and that model's release.</p>
              <p>The project is open source. View the code, methodology, and updates on <a href="https://github.com/jacoblincool/thousand-token-stories" target="_blank" rel="noopener noreferrer">GitHub</a>.</p>
            </article>
          </section>
        </section>
      </section>
    </main>

    <script>
      const form = document.getElementById("story-form");
      const promptInput = document.getElementById("prompt-input");
      const button = document.getElementById("submit-btn");
      const results = document.getElementById("results");
      const projectIntro = document.getElementById("project-intro");
      const modelOutputs = Array.from(document.querySelectorAll(".markdown-output")).map((outputElement) => {
        const modelBlock = outputElement.closest(".model-block");
        return {
          model: String(outputElement.getAttribute("data-model")),
          outputElement,
          statsElement: modelBlock ? modelBlock.querySelector(".stats") : null,
        };
      });

      const updateProjectIntroPlacement = () => {
        if (!results || !projectIntro) {
          return;
        }

        const columnCount = getComputedStyle(results)
          .gridTemplateColumns
          .trim()
          .split(" ")
          .filter(Boolean)
          .length;
        if (columnCount === 0) {
          return;
        }

        const occupiedColumns = modelOutputs.length % columnCount;
        const remainingColumns = occupiedColumns === 0
          ? columnCount
          : columnCount - occupiedColumns;
        projectIntro.classList.toggle("full-row", occupiedColumns === 0);
        projectIntro.style.gridColumn = "span " + remainingColumns;
      };

      updateProjectIntroPlacement();
      window.addEventListener("resize", updateProjectIntroPlacement);

      const escapeHtml = (value) => value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\"/g, "&quot;")
        .replace(/'/g, "&#39;");

      const inlineCodePattern = new RegExp(
        String.fromCharCode(96) + "([^" + String.fromCharCode(96) + "\\\\n]+)" + String.fromCharCode(96),
        "g"
      );
      const linkPattern = new RegExp("\\\\[([^\\\\]]+)\\\\]\\\\((https?://[^\\\\s)]+)\\\\)", "g");
      const boldPattern = new RegExp("\\\\*\\\\*([^*\\\\n]+)\\\\*\\\\*", "g");
      const italicPattern = new RegExp("\\\\*([^*\\\\n]+)\\\\*", "g");

      const renderInlineMarkdown = (value) => {
        let html = escapeHtml(value);
        html = html.replace(inlineCodePattern, "<code>$1</code>");
        html = html.replace(linkPattern, '<a href="$2" target="_blank" rel="noreferrer">$1</a>');
        html = html.replace(boldPattern, "<strong>$1</strong>");
        html = html.replace(italicPattern, "<em>$1</em>");
        return html;
      };

      const renderMarkdown = (markdown) => {
        const lines = markdown.split("\\n");
        const fence = String.fromCharCode(96).repeat(3);
        let html = "";
        let paragraph = [];
        let listType = "";
        let listItems = [];
        let codeLines = [];
        let inCode = false;

        const flushParagraph = () => {
          if (paragraph.length === 0) {
            return;
          }
          html += "<p>" + renderInlineMarkdown(paragraph.join("\\n")).replaceAll("\\n", "<br>") + "</p>";
          paragraph = [];
        };

        const flushList = () => {
          if (!listType) {
            return;
          }
          html += "<" + listType + ">";
          html += listItems.map((item) => "<li>" + renderInlineMarkdown(item) + "</li>").join("");
          html += "</" + listType + ">";
          listType = "";
          listItems = [];
        };

        for (const line of lines) {
          if (line.startsWith(fence)) {
            if (inCode) {
              html += "<pre><code>" + escapeHtml(codeLines.join("\\n")) + "</code></pre>";
              codeLines = [];
              inCode = false;
            } else {
              flushParagraph();
              flushList();
              inCode = true;
            }
            continue;
          }

          if (inCode) {
            codeLines.push(line);
            continue;
          }

          if (line.trim() === "") {
            flushParagraph();
            flushList();
            continue;
          }

          const heading = line.match(/^(#{1,6}) +(.+)$/);
          if (heading) {
            flushParagraph();
            flushList();
            const level = heading[1].length;
            html += "<h" + level + ">" + renderInlineMarkdown(heading[2]) + "</h" + level + ">";
            continue;
          }

          const unorderedItem = line.match(/^[ ]*[-*+] +(.+)$/);
          if (unorderedItem) {
            flushParagraph();
            if (listType !== "ul") {
              flushList();
              listType = "ul";
            }
            listItems.push(unorderedItem[1]);
            continue;
          }

          const orderedItem = line.match(/^[ ]*[0-9]+[.] +(.+)$/);
          if (orderedItem) {
            flushParagraph();
            if (listType !== "ol") {
              flushList();
              listType = "ol";
            }
            listItems.push(orderedItem[1]);
            continue;
          }

          if (line.startsWith(">")) {
            flushParagraph();
            flushList();
            html += "<blockquote>" + renderInlineMarkdown(line.slice(1).trim()) + "</blockquote>";
            continue;
          }

          if (line === "---" || line === "***") {
            flushParagraph();
            flushList();
            html += "<hr>";
            continue;
          }

          flushList();
          paragraph.push(line);
        }

        if (inCode) {
          html += "<pre><code>" + escapeHtml(codeLines.join("\\n")) + "</code></pre>";
        }
        flushParagraph();
        flushList();
        return html;
      };

      const updateStats = (statsElement, visibleText) => {
        if (!statsElement) {
          return;
        }

        const words = visibleText.match(/[A-Za-z0-9]+(?:['-][A-Za-z0-9]+)*/g) || [];
        const uniqueWords = new Set(words.map((word) => word.toLowerCase()));
        const characters = visibleText.replace(/\\s/g, "").length;
        const sentences = visibleText.split(/[.!?]+/).filter((part) => part.trim().length > 0).length;
        const values = {
          words: words.length.toLocaleString(),
          "unique-words": uniqueWords.size.toLocaleString(),
          characters: characters.toLocaleString(),
          sentences: sentences.toLocaleString(),
        };

        Object.entries(values).forEach(([name, value]) => {
          const stat = statsElement.querySelector('[data-stat="' + name + '"]');
          if (stat) {
            stat.textContent = value;
          }
        });
      };

      const renderOutput = (outputElement, statsElement, markdown, isStreaming) => {
        outputElement.innerHTML = renderMarkdown(markdown) + (isStreaming
          ? '<span class="streaming-cursor" aria-hidden="true">|</span>'
          : "");
        updateStats(statsElement, outputElement.textContent || "");
        outputElement.scrollTop = outputElement.scrollHeight;
      };

      const streamToOutput = async (model, outputElement, statsElement) => {
        const prompt = String(promptInput.value || "").trim();
        if (!prompt) {
          outputElement.textContent = "Please enter a prompt.";
          return;
        }

        let markdown = "";
        renderOutput(outputElement, statsElement, markdown, true);

        try {
          const response = await fetch("/chat", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ prompt, model }),
          });

          if (!response.ok || !response.body) {
            const text = await response.text();
            outputElement.textContent = text || "Request failed with status " + response.status;
            return;
          }

          const reader = response.body.getReader();
          const decoder = new TextDecoder();
          const newline = String.fromCharCode(10);
          const carriageReturn = String.fromCharCode(13);
          let eventBuffer = "";
          let streamFinished = false;

          const yieldForPaint = () => new Promise((resolve) => {
            const timeout = setTimeout(resolve, 50);
            requestAnimationFrame(() => {
              clearTimeout(timeout);
              resolve();
            });
          });

          const consumeEvent = async (event) => {
            const payload = event
              .split(newline)
              .filter((line) => line.startsWith("data:"))
              .map((line) => line.slice(5).trimStart())
              .join(newline)
              .trim();

            if (!payload) {
              return false;
            }

            if (payload === "[DONE]") {
              return true;
            }

            const chunk = JSON.parse(payload);
            const delta = chunk.choices?.[0]?.delta?.content;
            if (typeof delta === "string" && delta.length > 0) {
              markdown += delta;
              renderOutput(outputElement, statsElement, markdown, true);
              await yieldForPaint();
            }

            return false;
          };

          const consumeBufferedEvents = async (includeRemainder) => {
            eventBuffer = eventBuffer
              .split(carriageReturn + newline)
              .join(newline);
            const events = eventBuffer.split(newline + newline);
            eventBuffer = events.pop() || "";

            if (includeRemainder && eventBuffer.trim()) {
              events.push(eventBuffer);
              eventBuffer = "";
            }

            for (const event of events) {
              if (await consumeEvent(event)) {
                return true;
              }
            }

            return false;
          };

          while (!streamFinished) {
            const { done, value } = await reader.read();
            if (done) {
              break;
            }

            eventBuffer += decoder.decode(value, { stream: true });
            streamFinished = await consumeBufferedEvents(false);
          }

          if (!streamFinished) {
            eventBuffer += decoder.decode();
            await consumeBufferedEvents(true);
          }

          renderOutput(outputElement, statsElement, markdown, false);
        } catch (error) {
          outputElement.textContent = "Streaming failed. Please try again.";
        }
      };

      form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const prompt = String(promptInput.value || "").trim();
        if (!prompt) {
          const first = modelOutputs[0]?.outputElement;
          if (first) {
            first.textContent = "Please enter a prompt.";
          }
          return;
        }

        const modelEntries = modelOutputs.filter(({ outputElement }) => outputElement);
        if (modelEntries.length === 0) {
          return;
        }

        button.disabled = true;
        try {
          await Promise.all(
            modelEntries.map(async ({ model, outputElement, statsElement }) => {
              await streamToOutput(model, outputElement, statsElement);
            })
          );
        } finally {
          button.disabled = false;
        }
      });
    </script>
  </body>
</html>`;
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const configuredModels = getConfiguredModels(env);
    const url = new URL(request.url);

    if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
      return new Response(renderPage(configuredModels), {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
        },
      });
    }

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (url.pathname !== "/chat" || request.method !== "POST") {
      return new Response(
        JSON.stringify({ error: "Not found. Use GET / or POST /chat." }),
        {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    if (!env.OPENAI_API_KEY) {
      return new Response(
        JSON.stringify({ error: "OPENAI_API_KEY is not set" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    let payload: ChatRequest;
    try {
      payload = (await request.json()) as ChatRequest;
    } catch {
      return new Response(
        JSON.stringify({ error: "Request body must be valid JSON" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const prompt = typeof payload?.prompt === "string" ? payload.prompt.trim() : "";
    if (!prompt) {
      return new Response(
        JSON.stringify({ error: "`prompt` is required in JSON body" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }
    if (prompt.length > 150) {
      return new Response(
        JSON.stringify({ error: "Prompt exceeds 150 characters." }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const requestedModel = typeof payload?.model === "string" ? payload.model.trim() : "";
    const model = requestedModel.length > 0 ? requestedModel : DEFAULT_MODEL;
    if (!configuredModels.includes(model)) {
      return new Response(
        JSON.stringify({ error: "Requested model is not configured." }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const maxTokensFromEnv = Number.parseInt(
      env.OPENAI_MAX_TOKENS ?? `${DEFAULT_MAX_TOKENS}`,
      10
    );
    const maxTokens =
      Number.isFinite(maxTokensFromEnv) && maxTokensFromEnv > 0
        ? maxTokensFromEnv
        : DEFAULT_MAX_TOKENS;

    const openAIRequest: OpenAIChatRequest = {
      model,
      messages: [{ role: "user", content: prompt }],
      max_completion_tokens: maxTokens,
      stream: true,
    };

    const openAIResponse = await fetch(OPENAI_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(openAIRequest),
    });

    if (!openAIResponse.ok) {
      const responseBody = await openAIResponse.text();
      return new Response(responseBody, {
        status: openAIResponse.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!openAIResponse.body) {
      return new Response(
        JSON.stringify({ error: "OpenAI stream response is unavailable." }),
        {
          status: 502,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    return new Response(openAIResponse.body, {
      headers: {
        ...corsHeaders,
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-Accel-Buffering": "no",
      },
    });
  },
};
