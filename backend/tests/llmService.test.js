const { health } = require('../services/llmService');

let originalModel;

beforeEach(() => {
  originalModel = process.env.OLLAMA_MODEL;
  process.env.OLLAMA_MODEL = 'qwen3:4b';
});

afterEach(() => {
  jest.restoreAllMocks();
  if (originalModel === undefined) delete process.env.OLLAMA_MODEL;
  else process.env.OLLAMA_MODEL = originalModel;
});

test('reports Ollama and the configured model as available', async () => {
  jest.spyOn(global, 'fetch').mockResolvedValue({
    ok: true,
    json: async () => ({ models: [{ name: 'qwen3:4b' }] })
  });

  await expect(health()).resolves.toEqual({
    available: true,
    model: 'qwen3:4b',
    modelAvailable: true
  });
});

test('reports a reachable Ollama server when the configured model is missing', async () => {
  jest.spyOn(global, 'fetch').mockResolvedValue({
    ok: true,
    json: async () => ({ models: [{ name: 'llama3:latest' }] })
  });

  const result = await health();
  expect(result).toEqual({ available: true, model: 'qwen3:4b', modelAvailable: false });
  expect(result).not.toHaveProperty('error');
});

test('returns a safe error without leaking connection details when Ollama is unavailable', async () => {
  jest.spyOn(global, 'fetch').mockRejectedValue(new Error('secret connection data'));

  const result = await health();
  expect(result).toEqual({
    available: false,
    model: 'qwen3:4b',
    modelAvailable: false,
    error: 'Unable to connect to Ollama.'
  });
  expect(JSON.stringify(result)).not.toMatch(/secret connection data|stack|OLLAMA_MODEL/i);
});
