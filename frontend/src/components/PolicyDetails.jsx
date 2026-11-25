export default function PolicyDetails({ claim }) {
  return <article className="card policy-card">
    <div className="section-title policy-card-title">Applicable plans <span className="badge mock-data-badge">mock data</span></div>
    {claim.cob.policies.map((policy) => <div className="policy" key={policy.id}>
      <b>{policy.name}</b>
      <span>{policy.relationship} · holder: {policy.policyholder}</span>
      <span>Limit ₹{policy.coverageLimit.toLocaleString('en-IN')} · deductible ₹{policy.deductible.toLocaleString('en-IN')} · {policy.coinsurance * 100}% coinsurance</span>
    </div>)}
  </article>;
}
