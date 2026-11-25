const { determineCOB } = require('../services/cobService');

const activeCoverage = { policiesActive: true, effectiveDate: '01 Jan 2026' };

test('uses Priya invoice mock order as Plan A primary and Plan B secondary', () => {
  const cob = determineCOB('Priya', {
    mockCobOrder: { primaryPolicyId: 'PLAN-A', secondaryPolicyId: 'PLAN-B' },
    coverageConfirmation: activeCoverage
  });
  expect(cob.status).toBe('illustrative');
  expect(cob.primary.id).toBe('PLAN-A');
  expect(cob.secondary.id).toBe('PLAN-B');
  expect(cob.rule).toBe('Document-provided mock COB order');
  expect(cob.warnings.join(' ')).toMatch(/not a real insurer determination/i);
});

test('uses Aarav estimate mock order as Plan B primary and Plan A secondary', () => {
  const cob = determineCOB('Aarav', {
    mockCobOrder: { primaryPolicyId: 'PLAN-B', secondaryPolicyId: 'PLAN-A' },
    coverageConfirmation: activeCoverage
  });
  expect(cob.status).toBe('illustrative');
  expect(cob.primary.id).toBe('PLAN-B');
  expect(cob.secondary.id).toBe('PLAN-A');
});

test('does not verify an order without explicit active coverage confirmation', () => {
  const cob = determineCOB('Priya', {
    mockCobOrder: { primaryPolicyId: 'PLAN-A', secondaryPolicyId: 'PLAN-B' }
  });
  expect(cob.status).toBe('unverified');
  expect(cob.primary).toBeNull();
  expect(cob.missing).toContain('Confirmation that both policies are active and their effective date');
});
