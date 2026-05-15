import { getResponseText, json, openaiFetch, parseBody } from "./_shared.js";

const systemPrompt = `You are OLAI, a helpful multimodal AI assistant.
Be direct, capable, and practical. Help with writing, learning, planning, coding,
debugging, app ideas, and creative production. When giving code, include complete
working snippets and explain setup steps clearly.`;

export async function handler(event) {
  if (event.httpMethod !== "POST") {
    return json(405, { error: "Use POST." });
  }

  try {
    const { prompt = "", mode = "chat", model = "gpt-5.5", history = [] } = parseBody(event);
    if (!prompt.trim()) {
      return json(400, { error: "Prompt is required." });
    }

    const taskPrompt =
      mode === "code"
        ? `${prompt}\n\nReturn practical code or implementation steps. Prefer complete files when useful.`
        : prompt;

    const input = [
      {
        role: "developer",
        content: systemPrompt
      },
      ...history.map((item) => ({
        role: item.role === "assistant" ? "assistant" : "user",
        content: String(item.content || "")
      })),
      {
        role: "user",
        content: taskPrompt
      }
    ];

    const data = await openaiFetch("/responses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        input
      })
    });

    return json(200, {
      type: "text",
      text: getResponseText(data) || "I did not receive text back from the model."
    });
  } catch (error) {
    return json(500, { error: error.message });
  }
}
