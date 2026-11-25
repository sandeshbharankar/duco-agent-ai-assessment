import { formatCurrency } from '../utils/formatCurrency';

export default function COBBreakdown({ claim }) {
  const { cob, calculation } = claim;
  return <article className="card">
    <h4 className="section-title">Coordination of Benefits</h4>
    <p><b>Status:</b> {cob.status} — {cob.rule}</p>
    {cob.primary
      ? <p>Primary: {cob.primary.name} · Secondary: {cob.secondary.name}</p>
      : <p className="warning" role="note">No payer order is shown because supporting mock COB facts are missing.</p>}
    {calculation && <>
      <div className="metrics">
        <div><small>Billed amount</small><b>{formatCurrency(calculation.billedAmount)}</b></div>
        <div><small>Primary payment (mock)</small><b>{formatCurrency(calculation.primaryPayment)}</b></div>
        <div><small>Secondary payment (mock)</small><b>{formatCurrency(calculation.secondaryPayment)}</b></div>
        <div><small>Patient responsibility (mock)</small><b>{formatCurrency(calculation.patientResponsibility)}</b></div>
      </div>
      {calculation.reconciliation && <div
        className={`reconciliation ${calculation.reconciliation.balanced ? 'balanced' : 'unbalanced'}`}
        role={calculation.reconciliation.balanced ? 'status' : 'alert'}
      >
        <b>{calculation.reconciliation.balanced ? 'Payments reconcile' : 'Calculation warning'}</b>
        <span>{formatCurrency(calculation.reconciliation.totalPayments)} total payments / {formatCurrency(calculation.reconciliation.billedAmount)} billed</span>
        <small>Primary + secondary + patient responsibility = billed amount</small>
        {calculation.reconciliation.warning && <small>{calculation.reconciliation.warning}</small>}
      </div>}
      {calculation.expectedReconciliation && !calculation.expectedReconciliation.balanced && <div className="warning" role="alert">
        <b>External payment figures do not reconcile.</b>
        <div>Total: {formatCurrency(calculation.expectedReconciliation.totalPayments)} · Billed: {formatCurrency(calculation.expectedReconciliation.billedAmount)}</div>
        {calculation.expectedReconciliation.difference !== null
          ? <div>{calculation.expectedReconciliation.difference > 0 ? 'Shortfall' : 'Overage'}: {formatCurrency(Math.abs(calculation.expectedReconciliation.difference))}</div>
          : <div>The difference could not be calculated because payment values are missing or invalid.</div>}
        <div>{calculation.expectedReconciliation.warning}</div>
      </div>}
      {calculation.itemization && <p className="muted">
        Primary deductible {formatCurrency(calculation.itemization.primaryDeductible)}; primary coinsurance {formatCurrency(calculation.itemization.primaryCoinsurance)}.
        Secondary deductible {formatCurrency(calculation.itemization.secondaryDeductible)}; secondary coinsurance {formatCurrency(calculation.itemization.secondaryCoinsurance)}.
      </p>}
      {calculation.assumptions?.map((assumption) => <p className="muted" key={assumption}>Assumption: {assumption}</p>)}
      {calculation.warnings?.map((warning) => <p className="warning" role="note" key={warning}>{warning}</p>)}
    </>}
    {cob.missing.map((item) => <p className="muted" key={item}>• {item}</p>)}
    {cob.warnings.map((warning) => <p className="warning" role="note" key={warning}>{warning}</p>)}
  </article>;
}
