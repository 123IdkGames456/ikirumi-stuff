import { CreateMLCEngine } from "https://esm.run/@mlc-ai/web-llm";

const MODEL_IDS = [
  "Qwen2.5-1.5B-Instruct-q4f16_1-MLC",
  "Llama-3.2-3B-Instruct-q4f16_1-MLC"
];
const STORAGE_KEY = "ikirumi-local-ai-chat-v1";
const $ = (id) => document.getElementById(id);

const modelSelect = $("modelSelect");
const clearButton = $("clearButton");
const statusTitle = $("statusTitle");
const statusText = $("statusText");
const progressBar = $("progressBar");
const progressPercent = $("progressPercent");
const runtimePanel = $("runtimePanel");
const chat = $("chat");
const messagesEl = $("messages");
const welcome = $("welcome");
const composer = $("composer");
const promptInput = $("promptInput");
const sendButton = $("sendButton");
const stopButton = $("stopButton");
const composerHint = $("composerHint");

let engine = null;
let history = [];
let isGenerating = false;
let activeModel = "";
let loadSequence = 0;

function setStatus(title, message, progress = 0) {
  statusTitle.textContent = title;
  statusText.textContent = message;
  const safeProgress = Math.max(0, Math.min(100, progress));
  progressBar.style.width = safeProgress + "%";
  progressPercent.textContent = Math.round(safeProgress) + "%";
}
function setReady(ready) {
  promptInput.disabled = !ready || isGenerating;
  sendButton.disabled = !ready || isGenerating;
  modelSelect.disabled = isGenerating;
  composerHint.textContent = ready ? "Enter to send · Shift + Enter for a new line" : "Preparing the local model…";
}
function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function renderMarkdown(text) {
  const safe = escapeHtml(text);
  const blocks = [];
  let html = safe.replace(/```([\w-]*)\n?([\s\S]*?)```/g, (_, lang, code) => {
    const marker = "%%CODE" + blocks.length + "%%";
    blocks.push('<pre><code>' + code.replace(/\n$/, "") + '</code></pre>');
    return marker;
  });
  html = html.replace(/`([^`\n]+)`/g, "<code>$1</code>");
  html = html.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/^### (.+)$/gm, "<h4>$1</h4>");
  html = html.replace(/^## (.+)$/gm, "<h3>$1</h3>");
  html = html.replace(/^# (.+)$/gm, "<h3>$1</h3>");
  html = html.split(/\n{2,}/).map(part => {
    if (/^%%CODE\d+%%$/.test(part)) return part;
    if (/^(<h[34]>|<ul>|<ol>|<pre>)/.test(part)) return part;
    return "<p>" + part.replace(/\n/g, "<br>") + "</p>";
  }).join("");
  return html.replace(/%%CODE(\d+)%%/g, (_, index) => blocks[Number(index)]);
}
function scrollToBottom() {
  requestAnimationFrame(() => { chat.scrollTop = chat.scrollHeight; });
}
function addMessage(role, content = "", streaming = false) {
  welcome.hidden = true;
  const article = document.createElement("article");
  article.className = "message " + role;
  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = role === "user" ? "Y" : "✳";
  const body = document.createElement("div");
  body.className = "message-content" + (streaming ? " typing-cursor" : "");
  body.innerHTML = renderMarkdown(content);
  article.append(avatar, body);
  messagesEl.append(article);
  scrollToBottom();
  return body;
}
function redrawHistory() {
  messagesEl.replaceChildren();
  welcome.hidden = history.length > 0;
  for (const item of history) addMessage(item.role, item.content);
  scrollToBottom();
}
function saveHistory() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(history)); } catch { /* Storage may be unavailable. */ }
}
function loadHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (Array.isArray(saved)) history = saved.filter(item =>
      item && ["user", "assistant"].includes(item.role) && typeof item.content === "string"
    ).slice(-80);
  } catch { history = []; }
  redrawHistory();
}
async function bootModel(modelId) {
  const sequence = ++loadSequence;
  activeModel = modelId;
  engine = null;
  setReady(false);
  runtimePanel.hidden = false;
  setStatus("Preparing model…", "The model is being loaded into your browser. First-time setup can take a while.", 0);
  try {
    const created = await CreateMLCEngine(modelId, {
      initProgressCallback: (report) => {
        if (sequence !== loadSequence) return;
        const progress = typeof report.progress === "number" ? report.progress * 100 : 0;
        setStatus("Downloading and caching model", report.text || "Preparing model files in browser storage…", progress);
      }
    });
    if (sequence !== loadSequence) return;
    engine = created;
    setStatus("Ready to chat", "Model loaded. Your prompts are processed locally in this browser.", 100);
    composerHint.textContent = "Ready · Enter to send";
    setReady(true);
    promptInput.focus();
  } catch (error) {
    if (sequence !== loadSequence) return;
    console.error(error);
    setStatus("Model could not be loaded", error?.message || "Check your connection, available memory, and WebGPU support, then try another model.", 0);
    composerHint.textContent = "Model setup failed";
    setReady(false);
    statusTitle.textContent = "Model setup failed";
  }
}
async function sendMessage(text) {
  if (!engine || isGenerating || !text.trim()) return;
  const content = text.trim();
  history.push({role:"user", content});
  saveHistory();
  addMessage("user", content);
  promptInput.value = "";
  resizeInput();
  isGenerating = true;
  setReady(false);
  stopButton.hidden = false;
  const assistantBody = addMessage("assistant", "", true);
  const conversation = [
    {role:"system", content:"You are a helpful, clear, and friendly assistant. Be accurate, explain uncertainty, and format code in fenced code blocks."},
    ...history.map(item => ({role:item.role, content:item.content}))
  ];
  let answer = "";
  try {
    const stream = await engine.chat.completions.create({
      messages: conversation,
      stream: true,
      temperature: 0.7,
      max_tokens: 1200
    });
    for await (const chunk of stream) {
      const token = chunk.choices?.[0]?.delta?.content || "";
      if (token) {
        answer += token;
        assistantBody.innerHTML = renderMarkdown(answer);
        scrollToBottom();
      }
    }
  } catch (error) {
    if (!answer) answer = error?.message ? "Generation stopped or failed: " + error.message : "Generation stopped.";
    else answer += "\n\n[Generation stopped.]";
    assistantBody.innerHTML = renderMarkdown(answer);
  } finally {
    assistantBody.classList.remove("typing-cursor");
    if (answer.trim()) {
      history.push({role:"assistant", content:answer});
      saveHistory();
    }
    isGenerating = false;
    stopButton.hidden = true;
    setReady(Boolean(engine));
    if (engine) composerHint.textContent = "Ready · Enter to send";
    promptInput.focus();
  }
}
function resizeInput() {
  promptInput.style.height = "auto";
  promptInput.style.height = Math.min(promptInput.scrollHeight, 180) + "px";
}
composer.addEventListener("submit", (event) => {
  event.preventDefault();
  sendMessage(promptInput.value);
});
promptInput.addEventListener("input", resizeInput);
promptInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    composer.requestSubmit();
  }
});
stopButton.addEventListener("click", () => {
  if (engine && isGenerating) engine.interruptGenerate();
});
clearButton.addEventListener("click", () => {
  if (isGenerating) {
    engine?.interruptGenerate();
    return;
  }
  history = [];
  saveHistory();
  redrawHistory();
  promptInput.focus();
});
modelSelect.addEventListener("change", () => {
  if (isGenerating) return;
  bootModel(modelSelect.value);
});
document.querySelectorAll(".suggestion").forEach(button => {
  button.addEventListener("click", () => {
    if (!engine || isGenerating) return;
    sendMessage(button.textContent);
  });
});

async function start() {
  loadHistory();
  if (!("gpu" in navigator)) {
    runtimePanel.hidden = false;
    setStatus("WebGPU is not supported", "This browser or device does not expose WebGPU. Try an up-to-date Chrome or Edge browser on a supported device.", 0);
    composerHint.textContent = "WebGPU is required";
    return;
  }
  try {
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) throw new Error("No compatible WebGPU adapter was found.");
  } catch (error) {
    setStatus("WebGPU is unavailable", error.message || "Your device could not start WebGPU. Try another supported browser or device.", 0);
    composerHint.textContent = "WebGPU is required";
    return;
  }
  bootModel(modelSelect.value);
}
start();
