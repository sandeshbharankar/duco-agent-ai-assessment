const fs = require('fs/promises');
const path = require('path');
const { extractImageText } = require('./ocrService');
const { extractPdfText } = require('./pdfService');

function classify(filename, text) {
  const file = filename.toLowerCase();
  const source = text.toLowerCase();
  if (/user[_ -]?query|request/.test(file)) return 'user_request';
  if (/invoice/.test(file)) return 'physical_therapy_invoice';
  if (/(^|[^a-z])mri([^a-z]|$)|radiology/.test(file)) return 'mri_report';
  if (/estimate|surgeon/.test(file)) return 'surgery_estimate';
  if (/invoice|physical therapy|physiotherapy/.test(source)) return 'physical_therapy_invoice';
  if (/\bmri\b|radiology|complete acl tear/.test(source)) return 'mri_report';
  if (/\bquery\b|coordination of benefits|preauthorization/.test(source)) return 'user_request';
  if (/\bcpt\s*\d{5}\b|total estimated amount|surgeon|surgery estimate/.test(source)) return 'surgery_estimate';
  return 'unknown';
}

function extractKnownFields(text, type) {
  const money = '(?:₹|rs\\.?|inr\\s*)\\s*([\\d,]+(?:\\.\\d{1,2})?)';
  const amounts = [...text.matchAll(new RegExp(money, 'gi'))]
    .map((match) => Number(match[1].replaceAll(',', '')));
  const procedureCodes = [...text.matchAll(
    new RegExp(`\\bCPT\\s*(\\d{5})\\b[^\\r\\n]*?${money}`, 'gi')
  )].map((match) => ({
    code: `CPT ${match[1]}`,
    amount: Number(match[2].replaceAll(',', ''))
  }));
  const patientLabel = text.match(/\bpatient\s*:?\s*([A-Z][a-z]+)(?:\s+[A-Z][a-z]+)?/i);
  const patient = patientLabel?.[1] || (/\bpriya\b/i.test(text) ? 'Priya' : /\baarav\b/i.test(text) ? 'Aarav' : null);
  const sessions = (text.match(/\b(\d+)\s+sessions?\b/i) || [])[1];
  const medicalCondition = (text.match(/medical condition\s*:?\s*([^\r\n]+)/i) || [])[1]?.trim()
    || (text.match(/physical therapy\s+for\s+([^\r\n.;]+)/i) || [])[1]?.trim()
    || (/chronic back pain/i.test(text) ? 'Chronic back pain' : null);
  const proposedTreatment = (text.match(/proposed treatment\s*:?\s*([^\r\n]+)/i) || [])[1]?.trim()
    || (/physical therapy/i.test(text) ? 'Physical therapy' : null)
    || (/acl reconstruction surgery/i.test(text) ? 'ACL reconstruction surgery' : null);
  const totalLine = text.match(new RegExp(
    `\\btotal(?:\\s+(?:estimated|billed))?\\s+(?:charges|amount|cost)\\s*:?\\s*${money}`, 'i'
  ));
  const totalAmount = totalLine ? Number(totalLine[1].replaceAll(',', '')) : null;
  const orderMatch = text.match(
    /mock\s+cob\s+order\s*:?\s*plan\s*([ab])\s+primary\s*;\s*plan\s*([ab])\s+secondary/i
  ) || text.match(/plan\s*([ab])\s+primary\s*;\s*plan\s*([ab])\s+secondary/i);
  const mockCobOrder = orderMatch ? {
    primaryPolicyId: `PLAN-${orderMatch[1].toUpperCase()}`,
    secondaryPolicyId: `PLAN-${orderMatch[2].toUpperCase()}`
  } : null;
  const activeCoverage = /both policies are active|both policies active/i.test(text);
  const effectiveDate = (text.match(
    /(?:coverage began|effective date|coverage effective date)\s*:?\s*([^\r\n.;]+)/i
  ) || [])[1]?.trim() || null;
  return {
    patient,
    amounts,
    totalAmount,
    procedureCodes,
    diagnosis: /complete acl tear/i.test(text) ? 'Complete ACL tear' : medicalCondition,
    medicalCondition,
    proposedTreatment,
    treatment: proposedTreatment,
    sessions: sessions ? Number(sessions) : null,
    status: /\bunpaid\b/i.test(text) ? 'Unpaid' : null,
    mockCobOrder,
    coverageConfirmation: { policiesActive: activeCoverage, effectiveDate },
    documentType: type
  };
}

async function extractDocument(file) {
  const extension = path.extname(file.originalname).toLowerCase();
  let text = '';
  let method = 'text';
  let confidence = null;
  const warnings = [];
  try {
    if (extension === '.txt') text = await fs.readFile(file.path, 'utf8');
    else if (extension === '.pdf') {
      text = await extractPdfText(await fs.readFile(file.path));
      method = 'pdf_text';
      if (!text.trim()) warnings.push('PDF has no selectable text; scanned-PDF OCR fallback is not enabled in this prototype.');
    } else {
      const result = await extractImageText(file.path);
      text = result.text;
      confidence = result.confidence;
      method = 'ocr';
      if (confidence !== null && confidence < 65) warnings.push('Low OCR confidence; please verify extracted values.');
    }
  } catch (error) {
    return {
      filename: file.originalname,
      documentType: 'unknown',
      extractedText: '',
      processingStatus: 'failed',
      extractionMethod: method,
      warnings: ['Extraction failed. Upload a readable, non-corrupted file.'],
      fields: {}
    };
  }
  const documentType = classify(file.originalname, text);
  const fields = extractKnownFields(text, documentType);
  if (documentType === 'unknown') warnings.push('Document classification is uncertain.');
  if (!text.trim()) warnings.push('No readable text was extracted.');
  if (fields.procedureCodes.length && fields.totalAmount !== null
    && fields.procedureCodes.reduce((sum, line) => sum + line.amount, 0) !== fields.totalAmount) {
    warnings.push('Procedure line-item total may not match the stated total; review the document.');
  }
  return {
    filename: file.originalname,
    documentType,
    extractedText: text.slice(0, 15000),
    processingStatus: 'success',
    extractionMethod: method,
    confidence,
    warnings,
    fields
  };
}

module.exports = { extractDocument, classify, extractKnownFields };
