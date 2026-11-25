import { useRef } from 'react';
import { Upload, X } from 'lucide-react';

export default function FileUpload({ files, setFiles }) {
  const input = useRef();
  const add = (incoming) => setFiles((old) => [...old, ...Array.from(incoming)].slice(0, 6));

  return <section className="card" aria-labelledby="upload-title">
    <h2 className="section-title" id="upload-title"><Upload size={19} aria-hidden="true"/> Upload case documents</h2>
    <p className="muted" id="upload-help">PNG, JPG, PDF, or TXT · max 10 MB per file · up to 6 files</p>
    <button
      className="dropzone"
      type="button"
      aria-label="Select case documents to upload"
      aria-describedby="upload-help"
      onClick={() => input.current.click()}
    >
      <Upload size={22} aria-hidden="true"/>
      <span>Select documents</span>
    </button>
    <input
      ref={input}
      className="hidden"
      type="file"
      multiple
      accept=".png,.jpg,.jpeg,.pdf,.txt"
      aria-label="Select case documents to upload"
      aria-describedby="upload-help"
      onChange={(event) => add(event.target.files)}
    />
    <div className="file-list">
      {files.map((file, index) => <div className="file" key={`${file.name}-${index}`}>
        <span>{file.name} <small>{(file.size / 1024).toFixed(1)} KB</small></span>
        <button
          type="button"
          aria-label={`Remove file ${file.name}`}
          onClick={() => setFiles((old) => old.filter((_, fileIndex) => fileIndex !== index))}
        >
          <X size={16} aria-hidden="true"/>
        </button>
      </div>)}
    </div>
  </section>;
}
