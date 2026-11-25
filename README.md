# DuCO-Agent quick start

```powershell
git clone https://github.com/sandeshbharankar/duco-agent-ai-assessment.git
Set-Location duco-agent
npm run install:all
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
ollama pull qwen3:4b
Invoke-RestMethod http://127.0.0.1:11434/api/tags
npm run dev
```

Open the frontend at http://localhost:5173 and the health check at http://localhost:5000/api/health.

```powershell
npm test
npm run build
```
