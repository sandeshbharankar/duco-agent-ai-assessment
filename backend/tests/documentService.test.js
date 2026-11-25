const { classify, extractKnownFields } = require('../services/documentService');

test('classifies a surgery estimate before clinical ACL keywords', () => {
  expect(classify('surgeon_estimate.jpg', 'Aarav ACL reconstruction CPT 29888 INR 3,50,000')).toBe('surgery_estimate');
});

test('classifies a coordination request before its word estimate', () => {
  expect(classify('user_query.txt', 'Please coordinate benefits for Aarav surgery estimate.')).toBe('user_request');
});

test('preserves MRI classification when body text contains estimate-like terms', () => {
  expect(classify('aarav_mri_report.pdf', 'MRI report: complete ACL tear; CPT 29888 is referenced.'))
    .toBe('mri_report');
});

test('preserves physical-therapy invoice classification when body mentions an estimate', () => {
  expect(classify('priya_pt_invoice.png', 'Physical therapy invoice; surgery estimate mentioned.'))
    .toBe('physical_therapy_invoice');
});

test('extracts first name, treatment, totals, order, and coverage from an invoice', () => {
  const fields = extractKnownFields(
    'Patient: Priya Sen\nPhysical therapy for chronic back pain\n10 sessions\nTotal charges: INR 30,000\nStatus: unpaid\nPlan A PRIMARY; Plan B SECONDARY\nBoth policies active; coverage began 01 Jan 2026',
    'physical_therapy_invoice'
  );
  expect(fields).toMatchObject({
    patient: 'Priya',
    medicalCondition: 'chronic back pain',
    proposedTreatment: 'Physical therapy',
    sessions: 10,
    totalAmount: 30000,
    status: 'Unpaid',
    mockCobOrder: { primaryPolicyId: 'PLAN-A', secondaryPolicyId: 'PLAN-B' },
    coverageConfirmation: { policiesActive: true, effectiveDate: '01 Jan 2026' }
  });
});

test('extracts estimated CPT line items and total', () => {
  const fields = extractKnownFields(
    'Patient: Aarav Sen\nProposed treatment: ACL reconstruction surgery\nCPT 29888: INR 3,50,000\nCPT 29881: INR 1,00,000\nTotal estimated charges: INR 4,50,000',
    'surgery_estimate'
  );
  expect(fields.patient).toBe('Aarav');
  expect(fields.proposedTreatment).toBe('ACL reconstruction surgery');
  expect(fields.procedureCodes).toEqual([
    { code: 'CPT 29888', amount: 350000 },
    { code: 'CPT 29881', amount: 100000 }
  ]);
  expect(fields.totalAmount).toBe(450000);
});
