const patients = {
  priya: { name: 'Priya', relationship: { planA: 'policyholder', planB: 'dependent' } },
  aarav: { name: 'Aarav', relationship: { planA: 'dependent', planB: 'policyholder' } }
};
function getPatient(name) { return patients[String(name || '').toLowerCase()] || null; }
module.exports = { getPatient, patients };
