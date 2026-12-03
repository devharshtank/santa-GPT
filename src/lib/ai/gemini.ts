import "server-only";
import { GoogleGenAI } from "@google/genai";
import { AiServiceError, type GenerateJsonParams, type LlmProvider } from "./provider";

export class GeminiProvider implements LlmProvider {
  private client: GoogleGenAI;
  readonly model: string;

  readonly fallbackModel?: string;

  constructor(apiKey: string, model: string, apiVersion = "v1beta", fallbackModel?: string) {
    // v1beta is required for structured JSON-schema output and for current model aliases.
    this.client = new GoogleGenAI({ apiKey, apiVersion });
    this.model = model;
    this.fallbackModel = fallbackModel && fallbackModel !== model ? fallbackModel : undefined;
  }

  async generateJson(p: GenerateJsonParams): Promise<string> {
    const model = p.model ?? this.model;
    try {
      const res = await this.client.models.generateContent({
        model,
        contents: p.userPrompt,
        config: {
          systemInstruction: p.systemPrompt,
          responseMimeType: "application/json",
          responseJsonSchema: p.jsonSchema,
          maxOutputTokens: p.maxOutputTokens,
          temperature: p.temperature,
          abortSignal: p.signal,
        },
      });
      const text = res.text;
      if (!text) throw new AiServiceError("The AI returned an empty response.", 502, "empty_response");
      return text;
    } catch (err) {
      if (err instanceof AiServiceError) throw err;
      if (p.signal.aborted) throw new AiServiceError("The AI request timed out.", 504, "timeout", true);
      const status = (err as { status?: number }).status;
      const msg = (err as Error).message;
      if (status === 429 || status === 500 || status === 503 || status === 504) {
        console.warn(`[gemini] ${model} temporarily unavailable (${status})`);
        throw new AiServiceError("Santa's AI is very busy right now. Please try again in a minute.", 503, "upstream_busy", true);
      }
      if (status === 404) {
        console.error(`[gemini] model "${model}" not found:`, msg);
        throw new AiServiceError("The configured AI model is not available. Check GEMINI_MODEL on the server.", 502, "model_not_found");
      }
      if (status === 400 || status === 401 || status === 403) {
        console.error("[gemini] request rejected:", msg);
        throw new AiServiceError("The AI service rejected the request. Check server configuration.", 502, "upstream_rejected");
      }
      console.error("[gemini] error:", msg);
      throw new AiServiceError("The AI service is unavailable right now.", 502, "upstream_error", true);
    }
  }
}

let cached: LlmProvider | null = null;

/** Provider factory. Add other providers here later. */
export function getLlmProvider(): LlmProvider {
  if (cached) return cached;
  const key = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL;
  if (!key || !model) {
    throw new AiServiceError("AI is not configured. Set GEMINI_API_KEY and GEMINI_MODEL on the server.", 503, "not_configured");
  }
  cached = new GeminiProvider(key, model, process.env.GEMINI_API_VERSION || "v1beta", process.env.GEMINI_FALLBACK_MODEL || undefined);
  return cached;
}
