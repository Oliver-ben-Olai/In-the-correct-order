import { json, openaiFetch, parseBody } from "./_shared.js";

export async function handler(event) {
  if (event.httpMethod !== "POST") {
    return json(405, { error: "Use POST." });
  }

  try {
    const { prompt = "" } = parseBody(event);
    if (!prompt.trim()) {
      return json(400, { error: "Prompt is required." });
    }

    const form = new FormData();
    form.set("model", "sora-2");
    form.set("prompt", prompt);
    form.set("seconds", "4");
    form.set("size", "720x1280");

    const data = await openaiFetch("/videos", {
      method: "POST",
      body: form
    });

    return json(200, {
      type: "video",
      id: data.id,
      status: data.status,
      progress: data.progress,
      caption: "Video generation started by OLAI."
    });
  } catch (error) {
    return json(500, { error: error.message });
  }
}
