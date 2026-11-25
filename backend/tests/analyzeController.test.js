const { claimFrom, cobFactsFrom } = require('../controllers/analyzeController');
const { extractKnownFields } = require('../services/documentService');

test('combines Aarav MRI diagnosis with surgery-estimate details', () => {
  const estimateText = 'Patient Aarav\nProposed treatment ACL reconstruction surgery\nCPT 29888 INR 3,50,000\nCPT 29881 INR 1,00,000\nTotal estimated amount INR 4,50,000\nPlan B PRIMARY; Plan A SECONDARY\nBoth policies active; effective date 01 January 2026';
  const documents = [
    { documentType: 'surgery_estimate', fields: extractKnownFields(estimateText, 'surgery_estimate') },
    { documentType: 'mri_report', fields: { patient: 'Aarav', diagnosis: 'Complete ACL tear' } }
  ];
  expect(claimFrom(documents, 'Aarav')).toMatchObject({
    diagnosis: 'Complete ACL tear',
    treatment: 'ACL reconstruction surgery',
    amount: 450000,
    procedures: [
      { code: 'CPT 29888', amount: 350000 },
      { code: 'CPT 29881', amount: 100000 }
    ]
  });
  expect(cobFactsFrom(documents, 'Aarav')).toMatchObject({
    mockCobOrder: { primaryPolicyId: 'PLAN-B', secondaryPolicyId: 'PLAN-A' },
    coverageConfirmation: { policiesActive: true, effectiveDate: '01 January 2026' }
  });
});

test('uses Priya invoice amount, treatment, sessions, and unpaid status', () => {
  const invoiceText = 'Patient Priya\nPhysical therapy for chronic back pain\n10 sessions\nTotal billed amount INR 30,000\nClaim status UNPAID';
  const documents = [{
    documentType: 'physical_therapy_invoice',
    fields: extractKnownFields(invoiceText, 'physical_therapy_invoice')
  }];
  expect(claimFrom(documents, 'Priya')).toMatchObject({
    diagnosis: 'chronic back pain',
    treatment: 'Physical therapy',
    sessions: 10,
    amount: 30000,
    claimStatus: 'Unpaid'
  });
});
