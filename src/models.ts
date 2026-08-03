export type ReasoningEffort = "none" | "minimal" | "low";

export type ModelMetadata = {
  modelId: string;
  displayName: string;
  releaseDate: string;
  lowestSupportedReasoningEffort: ReasoningEffort | null;
};

export const models: readonly ModelMetadata[] = [
  {
    modelId: "gpt-5.6-terra",
    displayName: "GPT-5.6 Terra",
    releaseDate: "2026-07-09",
    lowestSupportedReasoningEffort: "none",
  },
  {
    modelId: "gpt-5.4-mini",
    displayName: "GPT-5.4 mini",
    releaseDate: "2026-03-17",
    lowestSupportedReasoningEffort: "none",
  },
  {
    modelId: "gpt-5-mini",
    displayName: "GPT-5 mini",
    releaseDate: "2025-08-07",
    lowestSupportedReasoningEffort: "minimal",
  },
  {
    modelId: "gpt-4.1-mini",
    displayName: "GPT-4.1 mini",
    releaseDate: "2025-04-14",
    lowestSupportedReasoningEffort: null,
  },
  {
    modelId: "gpt-4o-mini",
    displayName: "GPT-4o mini",
    releaseDate: "2024-07-18",
    lowestSupportedReasoningEffort: null,
  },
  {
    modelId: "o3-mini",
    displayName: "o3-mini",
    releaseDate: "2025-01-31",
    lowestSupportedReasoningEffort: "low",
  },
  {
    modelId: "o4-mini",
    displayName: "o4-mini",
    releaseDate: "2025-04-16",
    lowestSupportedReasoningEffort: "low",
  },
] as const;

export default models;
