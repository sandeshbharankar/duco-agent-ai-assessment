const { getPoliciesForPatient } = require('../mock-apis/insuranceAPI');

function determineCOB(patient, facts = {}) {
  const policies = getPoliciesForPatient(patient);
  const order = facts.mockCobOrder;
  const coverage = facts.coverageConfirmation;
  const primary = policies.find((policy) => policy.id === order?.primaryPolicyId);
  const secondary = policies.find((policy) => policy.id === order?.secondaryPolicyId);
  const missing = [];

  if (!primary || !secondary || primary.id === secondary.id) missing.push('An explicit mock COB primary/secondary order');
  if (!coverage?.policiesActive || !coverage?.effectiveDate) {
    missing.push('Confirmation that both policies are active and their effective date');
  }
  if (missing.length) {
    return {
      status: 'unverified',
      primary: null,
      secondary: null,
      rule: 'Document-provided mock COB order',
      policies,
      missing,
      warnings: ['Mock policies are not insurer verification.']
    };
  }
  return {
    status: 'illustrative',
    primary,
    secondary,
    rule: 'Document-provided mock COB order',
    policies,
    missing: [],
    warnings: ['This is a mock order from the uploaded documents, not a real insurer determination.']
  };
}
module.exports = { determineCOB };
