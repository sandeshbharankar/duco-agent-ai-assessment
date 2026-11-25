function finiteMoney(value) { return Number.isFinite(Number(value)) && Number(value) >= 0; }
function validPatient(value) { return typeof value === 'string' && /^[a-z -]{2,60}$/i.test(value); }
function validateToolArguments(name, args) {
  if (!args || typeof args !== 'object') return 'Tool arguments must be an object.';
  if (['getPatientClaim', 'getInsurancePolicy', 'determineCOBOrder', 'calculateClaim', 'generatePreAuthLetter'].includes(name) && args.patient && !validPatient(args.patient)) return 'Invalid patient name.';
  return null;
}
module.exports = { finiteMoney, validPatient, validateToolArguments };
