import { formatCurrency } from '../utils/formatCurrency';
export default function ClaimSummary({ claim }) {
  const illustrative = claim.cob.status === 'illustrative';
  return <article className="card claim">
    <div className="split">
      <div><span className="eyebrow">{claim.type.replace('_', ' ')}</span><h2>{claim.patient}</h2></div>
      <span className={`badge ${claim.cob.status}`}>{illustrative ? 'Illustrative mock COB' : claim.cob.status}</span>
    </div>
    <dl>
      <dt>Diagnosis / condition</dt><dd>{claim.diagnosis || 'Not extracted'}</dd>
      <dt>Treatment</dt><dd>{claim.treatment || 'Not extracted'}</dd>
      {claim.sessions && <><dt>Sessions</dt><dd>{claim.sessions}</dd></>}
      <dt>Claim amount</dt><dd>{formatCurrency(claim.amount)}</dd>
      <dt>Status</dt><dd>{claim.claimStatus || 'Not extracted'}</dd>
    </dl>
    {claim.procedures?.length > 0 && <div><strong>Procedure codes</strong>{claim.procedures.map((procedure) => <p key={procedure.code}>{procedure.code}: {formatCurrency(procedure.amount)}</p>)}</div>}
    {illustrative && <div className="warning">Illustrative mock calculation — not insurer verification</div>}
  </article>;
}
