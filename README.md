# DuCO-Agent

## Quick setup

### 1. Install prerequisites

Install these once:

- Node.js 20 or later: https://nodejs.org
- Ollama: https://ollama.com/download
- MongoDB is optional. The app works without it.

### 2. Clone the project

```powershell
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd duco-agent
```

### 3. Install dependencies

```powershell
npm run install:all
```

### 4. Create environment files

```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

Open `backend/.env` and ensure these values exist:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/duco_agent
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen3:4b
MAX_AGENT_STEPS=8
MAX_UPLOAD_SIZE_MB=10
NODE_ENV=development
```

Keep `frontend/.env` as:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### 5. Download the local AI model

```powershell
ollama pull qwen3:4b
ollama list
```

If `ollama list` shows `qwen3:4b`, the model is ready.

### 6. Verify Ollama is running

```powershell
Invoke-RestMethod http://127.0.0.1:11434/api/tags
```

If it returns model information, do not run `ollama serve`.

If it fails, run this in a separate terminal and leave it open:

```powershell
ollama serve
```

### 7. Start the project

```powershell
npm run dev
```

Open:

```text
http://localhost:5173
```

## Useful commands

```powershell
# Check backend, MongoDB, and Ollama status
Invoke-RestMethod http://localhost:5000/api/health

# Run tests
npm test

# Build frontend
npm run build

# Generate fictional test upload files
npm run generate:test-documents
```

## If something does not work

```powershell
# Stop the app with Ctrl + C, then restart it
npm run dev

# Check that Ollama and the model exist
ollama list
Invoke-RestMethod http://127.0.0.1:11434/api/tags
```

MongoDB is optional. If health check says the database is unavailable, document analysis still works.

Replace `<YOUR_GITHUB_REPOSITORY_URL>` with your repository URL before sharing this README.
