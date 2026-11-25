const { finiteMoney } = require('../utils/validators');

function moneyInMinorUnits(value) {
  return value !== null && value !== undefined && value !== ''
    && finiteMoney(value)
    ? Math.round(Number(value) * 100)
    : null;
}

function validatePaymentReconciliation({ billedAmount, primaryPayment, secondaryPayment, patientResponsibility }) {
  const billedMinor = moneyInMinorUnits(billedAmount);
  const primaryMinor = moneyInMinorUnits(primaryPayment);
  const secondaryMinor = moneyInMinorUnits(secondaryPayment);
  const patientMinor = moneyInMinorUnits(patientResponsibility);
  if ([billedMinor, primaryMinor, secondaryMinor, patientMinor].some((amount) => amount === null)) {
    return {
      balanced: false,
      billedAmount: billedMinor === null ? null : billedMinor / 100,
      totalPayments: null,
      difference: null,
      warning: 'Payment reconciliation requires non-negative billed, primary, secondary, and patient amounts.'
    };
  }
  const totalMinor = primaryMinor + secondaryMinor + patientMinor;
  const differenceMinor = billedMinor - totalMinor;
  const balanced = differenceMinor === 0;
  return {
    balanced,
    billedAmount: billedMinor / 100,
    totalPayments: totalMinor / 100,
    difference: differenceMinor / 100,
    warning: balanced ? null : 'Primary payment, secondary payment, and patient responsibility do not equal the billed amount.'
  };
}

function calculateClaim({ billedAmount, cob, expectedPayments }) {
  if (!finiteMoney(billedAmount)) throw Object.assign(new Error('A non-negative billed amount is required.'), { status: 400, expose: true });
  const billed = Math.round(Number(billedAmount) * 100) / 100;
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
  const primaryPayment = Math.round((primaryAllowed - primaryDeductible - primaryCoinsurance) * 100) / 100;

  const secondaryRemaining = Math.max(0, billed - primaryPayment);
  const secondaryAllowed = secondaryRemaining;
  const secondaryDeductible = Math.min(secondaryAllowed, cob.secondary.deductible);
  const secondaryCoinsurance = (secondaryAllowed - secondaryDeductible) * cob.secondary.coinsurance;
  const secondaryPayment = Math.round((secondaryAllowed - secondaryDeductible - secondaryCoinsurance) * 100) / 100;
  const patientResponsibility = Math.round((billed - primaryPayment - secondaryPayment) * 100) / 100;
  const warnings = ['Illustrative mock amounts only; this is not insurer approval, actual coverage, or a payment guarantee.'];
  const expectedReconciliation = expectedPayments
    ? validatePaymentReconciliation({ ...expectedPayments, billedAmount: billed })
    : null;
  const expectedPaymentsMatch = expectedPayments
    && moneyInMinorUnits(expectedPayments.primaryPayment) === moneyInMinorUnits(primaryPayment)
    && moneyInMinorUnits(expectedPayments.secondaryPayment) === moneyInMinorUnits(secondaryPayment)
    && moneyInMinorUnits(expectedPayments.patientResponsibility) === moneyInMinorUnits(patientResponsibility);
  if (expectedPayments && (!expectedReconciliation.balanced || !expectedPaymentsMatch)) {
    warnings.push('Externally expected payment figures conflict with the balanced illustrative calculation; review the arithmetic before relying on them.');
  }

  const reconciliation = validatePaymentReconciliation({
    billedAmount: billed,
    primaryPayment,
    secondaryPayment,
    patientResponsibility
  });
  if (!reconciliation.balanced) {
    return {
      billedAmount: billed,
      primaryPayment: null,
      secondaryPayment: null,
      patientResponsibility: null,
      status: 'calculation_warning',
      assumptions: [],
      reconciliation,
      expectedReconciliation,
      warnings: [...warnings, reconciliation.warning, 'No itemized payment totals are displayed until the calculation is reconciled.']
    };
  }
  return {
    billedAmount: billed,
    primaryPayment,
    secondaryPayment,
    patientResponsibility,
    reconciliation,
    expectedReconciliation,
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

module.exports = { calculateClaim, validatePaymentReconciliation };
