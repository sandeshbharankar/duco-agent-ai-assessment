const policies = [
  { id: 'PLAN-A', name: 'Plan A (mock)', policyholder: 'Priya', coverageLimit: 500000, deductible: 10000, coinsurance: 0.2, exclusions: [], verified: false },
  { id: 'PLAN-B', name: 'Plan B (mock)', policyholder: 'Aarav', coverageLimit: 400000, deductible: 15000, coinsurance: 0.25, exclusions: [], verified: false }
];
function getPoliciesForPatient(patient) { return policies.map((policy) => ({ ...policy, relationship: policy.policyholder.toLowerCase() === patient.toLowerCase() ? 'policyholder' : 'dependent' })); }
module.exports = { policies, getPoliciesForPatient };
