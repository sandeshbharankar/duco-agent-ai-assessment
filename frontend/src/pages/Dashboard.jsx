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

export default function Dashboard() {
  const [files, setFiles] = useState([]);
  const [query, setQuery] = useState('Determine COB, calculate illustrative benefits, and prepare a preauthorization draft where possible.');
  const [health, setHealth] = useState(null);
  const { result, loading, error, analyze } = useAnalysis();

  useEffect(() => {
    getHealth().then(setHealth).catch(() => setHealth({ status: 'offline' }));
  }, []);

  const localAIAvailable = health?.ollama?.available === true && health?.ollama?.modelAvailable === true;
  return <main>
    <header>
      <div className="brand">
        <div className="logo"><ShieldCheck aria-hidden="true"/></div>
        <div><h1>DuCO-Agent</h1><p>Local AI medical insurance coordination prototype</p></div>
      </div>
      <div className="status" role="status" aria-live="polite" aria-label="Service status">
        <span><Server size={14} aria-hidden="true"/> API: {health?.status || 'checking'}</span>
        <span><Sparkles size={14} aria-hidden="true"/> {localAIAvailable ? 'Local AI available.' : 'Local AI: optional / offline'}</span>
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
      <section className="card" aria-labelledby="coordination-title">
        <h2 className="section-title" id="coordination-title">Coordination request</h2>
        <textarea value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Coordination request"/>
        <button
          className="button"
          type="button"
          aria-label="Analyze uploaded documents"
          disabled={!files.length || loading}
          onClick={() => analyze(files, query)}
        >
          {loading ? 'Analyzing…' : 'Analyze documents'}
        </button>
        {error && <p className="error" role="alert">{error}</p>}
      </section>
    </div>
    {loading && <LoadingState/>}
    {result && <section className="results" aria-labelledby="results-title">
      <div className="notice">{result.disclaimer}</div>
      <h2 id="results-title">Separate claim results</h2>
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
      <section className="card" aria-labelledby="local-summary-title">
        <h3 className="section-title" id="local-summary-title">Local AI summary</h3>
        <p>{result.agent.summary}</p>
      </section>
    </section>}
  </main>;
}
