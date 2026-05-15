const modeButtons = document.querySelectorAll(".mode-button");
const form = document.querySelector("#promptForm");
const input = document.querySelector("#promptInput");
const modelSelect = document.querySelector("#modelSelect");
const sendButton = document.querySelector("#sendButton");
const clearButton = document.querySelector("#clearButton");
const conversation = document.querySelector("#conversation");
const modeTitle = document.querySelector("#modeTitle");
const modeEyebrow = document.querySelector("#modeEyebrow");

const modeCopy = {
  chat: {
    eyebrow: "General assistant",
    title: "What should OLAI help with?",
    placeholder: "Ask OLAI anything..."
  },
  code: {
    eyebrow: "App builder",
    title: "Describe the app, bug, or code you want.",
    placeholder: "Build me a React habit tracker with local storage..."
  },
  image: {
    eyebrow: "Image studio",
    title: "Describe the image OLAI should create.",
    placeholder: "A polished app icon for OLAI, emerald and amber, high detail..."
  },
  video: {
    eyebrow: "Video studio",
    title: "Describe the video OLAI should generate.",
    placeholder: "A 4 second cinematic shot of a futuristic AI workspace..."
  }
};

let activeMode = "chat";
const history = [];

modeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeMode = button.dataset.mode;
    modeButtons.forEach((item) => item.classList.toggle("active", item === button));
    modeTitle.textContent = modeCopy[activeMode].title;
    modeEyebrow.textContent = modeCopy[activeMode].eyebrow;
    input.placeholder = modeCopy[activeMode].placeholder;
    modelSelect.disabled = activeMode === "image" || activeMode === "video";
  });
});

clearButton.addEventListener("click", () => {
  history.length = 0;
  conversation.innerHTML = "";
  appendMessage("assistant", "Fresh page. What are we making?");
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const prompt = input.value.trim();
  if (!prompt) return;

  input.value = "";
  appendMessage("user", prompt);
  const thinking = appendMessage("assistant", "OLAI is thinking...");
  sendButton.disabled = true;

  try {
    const result = await sendPrompt(prompt);
    thinking.remove();
    renderAssistantResult(result);
  } catch (error) {
    thinking.remove();
    appendMessage("assistant", `Something needs attention: ${error.message}`, true);
  } finally {
    sendButton.disabled = false;
    input.focus();
  }
});

async function sendPrompt(prompt) {
  const endpoint = activeMode === "image" ? "/api/image" : activeMode === "video" ? "/api/video" : "/api/ai";
  const payload = {
    mode: activeMode,
    prompt,
    model: modelSelect.value,
    history: history.slice(-12)
  };

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "The server did not return a usable response.");
  }
  return data;
}

function renderAssistantResult(result) {
  if (result.type === "image") {
    appendRichMessage(`
      <p>${escapeHtml(result.caption || "Image generated.")}</p>
      <img src="${escapeHtml(result.imageUrl)}" alt="Generated image from OLAI" />
    `);
    return;
  }

  if (result.type === "video") {
    if (result.videoUrl) {
      appendRichMessage(`
        <p>${escapeHtml(result.caption || "Video generated.")}</p>
        <video src="${escapeHtml(result.videoUrl)}" controls></video>
      `);
      return;
    }

    appendMessage(
      "assistant",
      `Video job started. Status: ${result.status || "queued"}. Job ID: ${result.id || "unknown"}.`
    );
    return;
  }

  appendMessage("assistant", result.text || "OLAI finished, but no text came back.");
}

function appendMessage(role, text, isError = false) {
  const article = document.createElement("article");
  article.className = `message ${role}`;

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = role === "user" ? "U" : "O";

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  if (isError) bubble.classList.add("error");
  bubble.innerHTML = formatText(text);

  article.append(avatar, bubble);
  conversation.append(article);
  conversation.scrollTop = conversation.scrollHeight;

  if (!isError && role !== "assistant" && text !== "OLAI is thinking...") {
    history.push({ role, content: text });
  }
  if (!isError && role === "assistant" && text !== "OLAI is thinking...") {
    history.push({ role, content: text });
  }

  return article;
}

function appendRichMessage(html) {
  const article = document.createElement("article");
  article.className = "message assistant";
  article.innerHTML = `<div class="avatar">O</div><div class="bubble">${html}</div>`;
  conversation.append(article);
  conversation.scrollTop = conversation.scrollHeight;
}

function formatText(text) {
  const escaped = escapeHtml(text);
  const withCode = escaped.replace(/```([\s\S]*?)```/g, (_, code) => `<pre><code>${code.trim()}</code></pre>`);
  return withCode.replace(/\n/g, "<br />");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
