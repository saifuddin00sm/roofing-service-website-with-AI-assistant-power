import { buildSystemPrompt, type ChatContext } from "@/lib/assistant";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const GROQ_URL = process.env.GROQ_API_URL || "https://api.groq.com/openai/v1/chat/completions";
const MAX_MESSAGES = 20;
const MAX_CHARS = 2000;

const DEFAULT_MODEL = "openai/gpt-oss-120b";
// Tried in order when the configured model is retired or not enabled for this key
const FALLBACK_MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b"];
// Remembers a working fallback for the life of the server process
let fallbackModel: string | null = null;

interface IncomingMessage {
  role: "user" | "assistant";
  content: string;
}

function json(status: number, error: string) {
  return Response.json({ error }, { status });
}

// gpt-oss models reason before answering: keep that short and out of the visible reply
function modelParams(model: string) {
  return model.startsWith("openai/gpt-oss") ? { reasoning_effort: "low", include_reasoning: false } : {};
}

async function findAvailableModel(apiKey: string, exclude: string) {
  const res = await fetch(GROQ_URL.replace(/chat\/completions\/?$/, "models"), {
    headers: { Authorization: `Bearer ${apiKey}` },
  }).catch(() => null);
  if (!res?.ok) return null;
  const data: { data?: { id: string }[] } = await res.json().catch(() => ({}));
  const available = new Set((data.data ?? []).map((m) => m.id));
  return FALLBACK_MODELS.find((m) => m !== exclude && available.has(m)) ?? null;
}

export async function POST(req: Request) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || apiKey === "your_groq_api_key_here") {
    return json(
      503,
      "The chat assistant isn't configured yet. Add GROQ_API_KEY to .env.local and restart the server."
    );
  }

  const limit = rateLimit(`chat:${clientIp(req)}`, 20, 60_000);
  if (!limit.ok) {
    return json(429, `Too many messages. Try again in ${limit.retryAfter} seconds.`);
  }

  let body: { messages?: unknown; context?: ChatContext };
  try {
    body = await req.json();
  } catch {
    return json(400, "Request body must be JSON.");
  }

  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return json(400, "messages must be a non-empty array.");
  }

  const messages: IncomingMessage[] = body.messages
    .filter(
      (m): m is IncomingMessage =>
        !!m &&
        typeof m === "object" &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim().length > 0
    )
    .slice(-MAX_MESSAGES)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));

  if (messages.at(-1)?.role !== "user") {
    return json(400, "The last message must come from the user.");
  }

  const systemPrompt = buildSystemPrompt(body.context);
  const callGroq = (model: string) =>
    fetch(GROQ_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: systemPrompt }, ...messages],
        temperature: 0.4,
        max_tokens: 1024,
        stream: true,
        ...modelParams(model),
      }),
      signal: req.signal,
    }).catch((err: unknown) => err as Error);

  const model = fallbackModel || process.env.GROQ_MODEL || DEFAULT_MODEL;
  let upstream = await callGroq(model);

  // If Groq has retired the model (or this key can't use it), switch to one that works
  if (!(upstream instanceof Error) && (upstream.status === 400 || upstream.status === 404)) {
    const detail = await upstream.clone().text().catch(() => "");
    if (/model_not_found|model_decommissioned|does not exist/.test(detail)) {
      const alternative = await findAvailableModel(apiKey, model);
      if (alternative) {
        console.warn(
          `[chat] Groq model "${model}" is unavailable; using "${alternative}" instead. Set GROQ_MODEL in .env.local to choose a model.`
        );
        fallbackModel = alternative;
        upstream = await callGroq(alternative);
      }
    }
  }

  if (upstream instanceof Error) {
    return json(502, "Couldn't reach the AI service. Check your connection and try again.");
  }

  if (!upstream.ok || !upstream.body) {
    const detail = await upstream.text().catch(() => "");
    console.error("[chat] Groq error", upstream.status, detail.slice(0, 500));
    if (upstream.status === 401) return json(502, "The Groq API key was rejected. Check GROQ_API_KEY.");
    if (upstream.status === 429) return json(429, "The assistant is busy right now. Try again in a moment.");
    if (/model_not_found|model_decommissioned/.test(detail)) {
      return json(502, "The configured AI model isn't available. Set GROQ_MODEL in .env.local to a model your Groq key can use.");
    }
    return json(502, "The AI service returned an error. Try again, or call the office.");
  }

  // Convert Groq's OpenAI-style SSE stream into a plain text stream of content deltas.
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";

  const stream = upstream.body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        buffer += decoder.decode(chunk, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;
          const data = trimmed.slice(5).trim();
          if (data === "[DONE]") continue;
          try {
            const delta = JSON.parse(data).choices?.[0]?.delta?.content;
            if (delta) controller.enqueue(encoder.encode(delta));
          } catch {
            // Ignore keep-alives and partial frames
          }
        }
      },
    })
  );

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-RateLimit-Remaining": String(limit.remaining),
    },
  });
}
