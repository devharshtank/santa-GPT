import type { z } from "zod";

export interface GenerateJsonParams {
  systemPrompt: string;
  userPrompt: string;
  /** JSON schema describing the expected output. */
  jsonSchema: Record<string, unknown>;
  maxOutputTokens: number;
  temperature: number;
  signal: AbortSignal;
  /** Overrides the provider's default model for this call. */
  model?: string;
}

/** Any LLM provider must implement this to be used by the recommendation service. */
export interface LlmProvider {
  readonly model: string;
  /** Optional second model to try when the primary one is overloaded. */
  readonly fallbackModel?: string;
  generateJson(params: GenerateJsonParams): Promise<string>;
}

export class AiServiceError extends Error {
  constructor(
    message: string,
    public readonly status: number = 502,
    public readonly code: string = "ai_error",
    /** True for temporary upstream problems (overload, rate limit, timeout) worth retrying. */
    public readonly retryable: boolean = false,
  ) {
    super(message);
  }
}

export type Infer<T extends z.ZodType> = z.infer<T>;
