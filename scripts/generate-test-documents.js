/* Creates synthetic fixtures only. These are not real medical records or insurance documents. */
const PDFDocument = require('../backend/node_modules/pdfkit');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const output = path.join(__dirname, '..', 'sample-data');
fs.mkdirSync(output, { recursive: true });

function createPdf(fileName, draw) {
  return new Promise((resolve, reject) => {
    const file = path.join(output, fileName);
    const doc = new PDFDocument({ size: 'A4', margin: 54 });
    const stream = fs.createWriteStream(file);
    doc.pipe(stream);
    doc.save().opacity(0.09).fontSize(42).fillColor('#b91c1c').rotate(-35, { origin: [295, 420] }).text('SYNTHETIC TEST DATA', 40, 380, { align: 'center', width: 500 }).restore();
    draw(doc);
    doc.end();
    stream.on('finish', () => resolve(file));
    stream.on('error', reject);
  });
}

function heading(doc, title, subtitle) {
  doc.fillColor('#0f3d56').font('Helvetica-Bold').fontSize(21).text(title);
  doc.moveDown(0.25).fillColor('#64748b').font('Helvetica').fontSize(9).text(subtitle);
  doc.moveDown(1.2).fillColor('#172554');
}

function row(doc, label, value) {
  doc.font('Helvetica-Bold').fontSize(11).fillColor('#334155').text(label, { continued: true });
  doc.font('Helvetica').fillColor('#172554').text(`  ${value}`);
  doc.moveDown(0.35);
}

async function main() {
  const invoicePdf = await createPdf('_priya_invoice_source.pdf', (doc) => {
    heading(doc, 'Greenfield Physiotherapy Centre', 'SYNTHETIC TEST INVOICE - NOT A REAL MEDICAL BILL');
    row(doc, 'Invoice No.', 'TEST-PT-2026-001'); row(doc, 'Patient', 'Priya'); row(doc, 'Service date', '15 November 2026'); row(doc, 'Medical condition', 'Chronic back pain');
    doc.moveDown().font('Helvetica-Bold').fontSize(12).text('Service details'); doc.moveDown(0.5); doc.font('Helvetica').fontSize(11).text('6 sessions of physical therapy                                     INR 30,000');
    doc.moveDown().font('Helvetica-Bold').fontSize(14).fillColor('#0f3d56').text('Total billed amount: INR 30,000');
    doc.moveDown().font('Helvetica-Bold').fillColor('#b45309').text('Claim status: UNPAID');
    doc.moveDown(2).font('Helvetica').fontSize(8).fillColor('#64748b').text('Generated solely to test DuCO-Agent OCR and extraction.');
  });
  const estimatePdf = await createPdf('_surgeon_estimate_source.pdf', (doc) => {
    heading(doc, 'OrthoCare Surgical Clinic', 'SYNTHETIC TEST SURGERY ESTIMATE - NOT A REAL QUOTATION');
    row(doc, 'Estimate No.', 'TEST-ACL-2026-002'); row(doc, 'Patient', 'Aarav'); row(doc, 'Proposed treatment', 'ACL reconstruction surgery');
    doc.moveDown().font('Helvetica-Bold').fontSize(12).text('Estimated procedure costs'); doc.moveDown(0.6); doc.font('Helvetica').fontSize(11).text('CPT 29888    Procedure description not provided                 INR 3,50,000'); doc.moveDown(0.5).text('CPT 29881    Procedure description not provided                 INR 1,00,000');
    doc.moveDown().font('Helvetica-Bold').fontSize(14).fillColor('#0f3d56').text('Total estimated amount: INR 4,50,000');
    doc.moveDown(2).font('Helvetica').fontSize(8).fillColor('#64748b').text('Generated solely to test DuCO-Agent OCR and extraction.');
  });
  await createPdf('aarav_mri_report.pdf', (doc) => {
    heading(doc, 'Radiology Report', 'SYNTHETIC TEST CLINICAL DOCUMENT - NOT A REAL MEDICAL REPORT');
    row(doc, 'Patient', 'Aarav'); row(doc, 'Report date', '14 November 2026'); row(doc, 'Study', 'MRI of the knee');
    doc.moveDown().font('Helvetica-Bold').fontSize(12).text('Findings'); doc.moveDown(0.5).font('Helvetica').fontSize(11).text('Complete ACL tear is identified. This report provides clinical evidence only and does not establish insurance coverage, reimbursement, or authorization.');
    doc.moveDown().font('Helvetica-Bold').fontSize(12).text('Impression'); doc.moveDown(0.5).font('Helvetica').fontSize(11).text('Complete ACL tear. Correlate clinically with the treating specialist.');
    doc.moveDown(2).font('Helvetica').fontSize(8).fillColor('#64748b').text('Generated solely to test DuCO-Agent PDF text extraction.');
  });
  execFileSync('pdftoppm', ['-png', '-singlefile', '-r', '170', invoicePdf, path.join(output, 'priya_pt_invoice')], { stdio: 'inherit' });
  execFileSync('pdftoppm', ['-jpeg', '-singlefile', '-r', '170', estimatePdf, path.join(output, 'surgeon_estimate')], { stdio: 'inherit' });
  fs.unlinkSync(invoicePdf); fs.unlinkSync(estimatePdf);
  console.log(`Created test documents in ${output}`);
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
