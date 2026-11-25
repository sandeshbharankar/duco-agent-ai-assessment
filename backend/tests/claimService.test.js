const { determineCOB } = require('../services/cobService'); const { calculateClaim } = require('../services/claimService'); const { executeTool } = require('../utils/executeTool');
test('does not fabricate payer order with incomplete COB facts', () => { const cob = determineCOB('Priya'); expect(cob.status).toBe('unverified'); expect(cob.primary).toBeNull(); });
test('does not calculate payments when COB is unverified', () => { const result = calculateClaim({ billedAmount: 30000, cob: determineCOB('Priya') }); expect(result.patientResponsibility).toBeNull(); expect(result.status).toBe('unverified'); });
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
});
test('rejects an unregistered agent tool', async () => { await expect(executeTool('shell', {})).rejects.toThrow('Tool not allowed'); });
