import { useEffect, useState } from 'react';
import { ShieldCheck, Server, Sparkles } from 'lucide-react';
import FileUpload from '../components/FileUpload';
import ClaimSummary from '../components/ClaimSummary';
import COBBreakdown from '../components/COBBreakdown';
import AgentActivity from '../components/AgentActivity';
import PreAuthDownload from '../components/PreAuthDownload';
import DocumentPreview from '../components/DocumentPreview';
import PolicyDetails from '../components/PolicyDetails';
import MissingInformation from '../components/MissingInformation';
import LoadingState from '../components/LoadingState';
import { useAnalysis } from '../hooks/useAnalysis';
import { getHealth } from '../services/api';

function localAIStatus(health) {
  const ollama = health?.ollama;
  if (!ollama) return 'Ollama unavailable: Health status unavailable.';
  if (!ollama.available) return `Ollama unavailable: ${ollama.error || 'Unable to check local AI status.'}`;
  const model = ollama.model || 'qwen3:4b';
  return ollama.modelAvailable
    ? `Local AI available (${model})`
    : `Ollama reachable; model ${model} is missing`;
}

export default function Dashboard() {
  const [files, setFiles] = useState([]);
  const [query, setQuery] = useState('Determine COB, calculate illustrative benefits, and prepare a preauthorization draft where possible.');
  const [health, setHealth] = useState(null);
  const { result, loading, error, analyze } = useAnalysis();

  useEffect(() => {
    getHealth()
      .then(setHealth)
      .catch(() => setHealth({
        status: 'offline',
        ollama: { available: false, error: 'Health endpoint unavailable.' }
      }));
  }, []);

  return <main>
    <header>
      <div className="brand">
        <div className="logo"><ShieldCheck/></div>
        <div><h1>DuCO-Agent</h1><p>Local AI medical insurance coordination prototype</p></div>
      </div>
      <div className="status">
        <span><Server size={14}/> API: {health?.status || 'checking'}</span>
        <span><Sparkles size={14}/> {health ? localAIStatus(health) : 'Checking local AI status…'}</span>
      </div>
    </header>
    <section className="hero">
      <div>
        <span className="eyebrow">CASE WORKBENCH</span>
        <h2>Extract, validate, and coordinate — without inventing payer facts.</h2>
        <p>Upload clinical and billing records. Deterministic rules calculate only when required information is available.</p>
      </div>
    </section>
    <div className="grid two">
      <FileUpload files={files} setFiles={setFiles}/>
      <section className="card">
        <div className="section-title">Coordination request</div>
        <textarea value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Coordination request"/>
        <button className="button" disabled={!files.length || loading} onClick={() => analyze(files, query)}>
          {loading ? 'Analyzing…' : 'Analyze documents'}
        </button>
        {error && <p className="error">{error}</p>}
      </section>
    </div>
    {loading && <LoadingState/>}
    {result && <section className="results">
      <div className="notice">{result.disclaimer}</div>
      <h2>Separate claim results</h2>
      <div className="claims">
        {result.claims.map((claim) => <div key={claim.patient} className="claim-stack">
          <ClaimSummary claim={claim}/>
          <COBBreakdown claim={claim}/>
          <PolicyDetails claim={claim}/>
        </div>)}
      </div>
      <PreAuthDownload letter={result.letter}/>
      <div className="grid two">
        <AgentActivity events={result.events}/>
        <MissingInformation claims={result.claims}/>
      </div>
      <DocumentPreview documents={result.documents}/>
      <section className="card">
        <div className="section-title">Local AI summary</div>
        <p>{result.agent.summary}</p>
      </section>
    </section>}
  </main>;
}
