const BASE = () => process.env.OLLAMA_BASE_URL || 'http://localhost:11434'; const MODEL = () => process.env.OLLAMA_MODEL || 'qwen3:4b';
async function request(path, body, timeout = 45000) { const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), timeout); try { const response = await fetch(`${BASE()}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: controller.signal }); if (!response.ok) throw new Error(`Ollama returned ${response.status}`); return response.json(); } finally { clearTimeout(timer); } }
async function chat(messages, tools) { return request('/api/chat', { model: MODEL(), messages, tools, stream: false, options: { temperature: 0 } }); }
async function health() {
  const model = MODEL();
  const unavailable = (error) => ({ available: false, model, modelAvailable: false, error });
  try {
    const response = await fetch(`${BASE()}/api/tags`, { signal: AbortSignal.timeout(3000) });
    if (!response.ok) return unavailable(`Ollama health check failed (HTTP ${response.status}).`);

    let data;
    try {
      data = await response.json();
    } catch {
      return unavailable('Ollama returned an invalid model list.');
    }

    const models = Array.isArray(data?.models) ? data.models : [];
    const modelAvailable = models.some((item) => typeof item?.name === 'string'
      && (item.name === model || item.name.startsWith(`${model}:`)));
    return { available: true, model, modelAvailable };
  } catch (error) {
    const timedOut = error?.name === 'AbortError' || error?.name === 'TimeoutError';
    return unavailable(timedOut ? 'Ollama did not respond within 3 seconds.' : 'Unable to connect to Ollama.');
  }
}
module.exports = { chat, health };
