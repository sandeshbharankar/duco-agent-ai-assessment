const { finiteMoney } = require('../utils/validators');

function calculateClaim({ billedAmount, cob, expectedPayments }) {
  if (!finiteMoney(billedAmount)) throw Object.assign(new Error('A non-negative billed amount is required.'), { status: 400, expose: true });
  const billed = Number(billedAmount);
  if (!cob || cob.status !== 'illustrative' || !cob.primary || !cob.secondary) {
    return {
      billedAmount: billed,
      primaryPayment: null,
      secondaryPayment: null,
      patientResponsibility: null,
      status: 'unverified',
      assumptions: [],
      warnings: ['No payment calculation was made because the document-provided mock COB order is incomplete.']
    };
  }

  const primaryAllowed = billed;
  const primaryDeductible = Math.min(primaryAllowed, cob.primary.deductible);
  const primaryCoinsurance = (primaryAllowed - primaryDeductible) * cob.primary.coinsurance;
  const primaryPayment = Math.round(primaryAllowed - primaryDeductible - primaryCoinsurance);

  const secondaryRemaining = Math.max(0, billed - primaryPayment);
  const secondaryAllowed = secondaryRemaining;
  const secondaryDeductible = Math.min(secondaryAllowed, cob.secondary.deductible);
  const secondaryCoinsurance = (secondaryAllowed - secondaryDeductible) * cob.secondary.coinsurance;
  const secondaryPayment = Math.round(secondaryAllowed - secondaryDeductible - secondaryCoinsurance);
  const patientResponsibility = Math.round(billed - primaryPayment - secondaryPayment);
  const warnings = ['Illustrative mock amounts only; this is not insurer approval, actual coverage, or a payment guarantee.'];
  const externalExpected = expectedPayments && [
    expectedPayments.primaryPayment,
    expectedPayments.secondaryPayment,
    expectedPayments.patientResponsibility
  ].every(finiteMoney);
  if (externalExpected && (
    expectedPayments.primaryPayment + expectedPayments.secondaryPayment + expectedPayments.patientResponsibility !== billed
    || expectedPayments.primaryPayment !== primaryPayment
    || expectedPayments.secondaryPayment !== secondaryPayment
    || expectedPayments.patientResponsibility !== patientResponsibility
  )) {
    warnings.push('Externally expected payment figures conflict with the balanced illustrative calculation; review the arithmetic before relying on them.');
  }

  const balanced = primaryPayment + secondaryPayment + patientResponsibility === billed;
  if (!balanced) {
    return {
      billedAmount: billed,
      primaryPayment: null,
      secondaryPayment: null,
      patientResponsibility: null,
      status: 'calculation_warning',
      assumptions: [],
      warnings: [...warnings, 'The payment totals do not balance to the billed amount, so no itemized payment totals are displayed.']
    };
  }
  return {
    billedAmount: billed,
    primaryPayment,
    secondaryPayment,
    patientResponsibility,
    itemization: {
      primaryDeductible,
      primaryCoinsurance: Math.round(primaryCoinsurance),
      secondaryDeductible,
      secondaryCoinsurance: Math.round(secondaryCoinsurance)
    },
    status: 'illustrative',
    assumptions: [
      'Billed amount is used as the allowed amount; policy limits are treated as informational because remaining aggregate benefits are unknown.',
      'Each policy deductible and coinsurance are applied to that policy’s remaining allowed amount.',
      'No additional copay, exclusion, or out-of-pocket maximum is assumed.'
    ],
    warnings
  };
}

module.exports = { calculateClaim };
