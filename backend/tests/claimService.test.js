const { determineCOB } = require('../services/cobService'); const { calculateClaim, validatePaymentReconciliation } = require('../services/claimService'); const { executeTool } = require('../utils/executeTool');
test('does not fabricate payer order with incomplete COB facts', () => { const cob = determineCOB('Priya'); expect(cob.status).toBe('unverified'); expect(cob.primary).toBeNull(); });
test('does not calculate payments when COB is unverified', () => {
  const result = calculateClaim({ billedAmount: 30000, cob: determineCOB('Priya') });
  expect(result).toMatchObject({
    primaryPayment: null,
    secondaryPayment: null,
    patientResponsibility: null,
    status: 'unverified'
  });
});
test.each([
  ['Priya', 30000, { primaryPolicyId: 'PLAN-A', secondaryPolicyId: 'PLAN-B' }, 16000, 0, 14000],
  ['Aarav', 450000, { primaryPolicyId: 'PLAN-B', secondaryPolicyId: 'PLAN-A' }, 326250, 91000, 32750]
])('%s mock calculation balances to the billed amount', (patient, billedAmount, mockCobOrder, primaryPayment, secondaryPayment, patientResponsibility) => {
  const cob = determineCOB(patient, {
    mockCobOrder,
    coverageConfirmation: { policiesActive: true, effectiveDate: '01 Jan 2026' }
  });
  const result = calculateClaim({ billedAmount, cob });
  expect(result).toMatchObject({ status: 'illustrative', primaryPayment, secondaryPayment, patientResponsibility });
  expect(result.primaryPayment + result.secondaryPayment + result.patientResponsibility).toBe(billedAmount);
  expect(result.reconciliation).toMatchObject({ balanced: true, billedAmount, totalPayments: billedAmount, difference: 0 });
});
test('flags independently supplied payment totals that do not reconcile', () => {
  const reconciliation = validatePaymentReconciliation({
    billedAmount: 450000,
    primaryPayment: 326250,
    secondaryPayment: 91000,
    patientResponsibility: 22750
  });
  expect(reconciliation).toMatchObject({
    balanced: false,
    billedAmount: 450000,
    totalPayments: 440000,
    difference: 10000
  });
  expect(reconciliation.warning).toMatch(/do not equal the billed amount/i);
});
test('rejects missing or negative amounts in payment reconciliation', () => {
  expect(validatePaymentReconciliation({
    billedAmount: 100,
    primaryPayment: 50,
    secondaryPayment: null,
    patientResponsibility: 50
  }).balanced).toBe(false);
  expect(validatePaymentReconciliation({
    billedAmount: 100,
    primaryPayment: 110,
    secondaryPayment: 0,
    patientResponsibility: -10
  }).balanced).toBe(false);
});
test('returns a warning and hides payment amounts when calculation data cannot reconcile', () => {
  const cob = determineCOB('Priya', {
    mockCobOrder: { primaryPolicyId: 'PLAN-A', secondaryPolicyId: 'PLAN-B' },
    coverageConfirmation: { policiesActive: true, effectiveDate: '01 Jan 2026' }
  });
  cob.primary.coinsurance = Number.NaN;

  const result = calculateClaim({ billedAmount: 30000, cob });
  expect(result).toMatchObject({
    status: 'calculation_warning',
    primaryPayment: null,
    secondaryPayment: null,
    patientResponsibility: null,
    reconciliation: { balanced: false }
  });
  expect(result.warnings.join(' ')).toMatch(/reconciliation requires non-negative/i);
});
test('reconciles currency amounts to the nearest paise', () => {
  expect(validatePaymentReconciliation({
    billedAmount: 0.6,
    primaryPayment: 0.1,
    secondaryPayment: 0.2,
    patientResponsibility: 0.3
  })).toMatchObject({ balanced: true, billedAmount: 0.6, totalPayments: 0.6, difference: 0 });
});
test('warns when externally expected payment figures conflict with arithmetic', () => {
  const cob = determineCOB('Aarav', {
    mockCobOrder: { primaryPolicyId: 'PLAN-B', secondaryPolicyId: 'PLAN-A' },
    coverageConfirmation: { policiesActive: true, effectiveDate: '01 Jan 2026' }
  });
  const result = calculateClaim({
    billedAmount: 450000,
    cob,
    expectedPayments: { primaryPayment: 326250, secondaryPayment: 91000, patientResponsibility: 22750 }
  });
  expect(result.patientResponsibility).toBe(32750);
  expect(result.warnings.join(' ')).toMatch(/externally expected payment figures conflict/i);
  expect(result.primaryPayment + result.secondaryPayment + result.patientResponsibility).toBe(450000);
  expect(result.expectedReconciliation).toMatchObject({ balanced: false, totalPayments: 440000, difference: 10000 });
});
test('rejects an unregistered agent tool', async () => { await expect(executeTool('shell', {})).rejects.toThrow('Tool not allowed'); });
