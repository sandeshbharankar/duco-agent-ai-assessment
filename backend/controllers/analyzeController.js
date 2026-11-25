const { extractDocument } = require('../services/documentService');
const { determineCOB } = require('../services/cobService');
const { calculateClaim } = require('../services/claimService');
const { generateDraft } = require('../services/letterService');
const { runAgent } = require('../services/agentService');
const { cleanup } = require('../utils/fileUtils');
const { activity } = require('../utils/logger');
const Analysis = require('../models/Analysis');
const mongoose = require('mongoose');

function claimFrom(docs, patient) {
  const relevant = docs.filter((doc) => doc.fields.patient === patient);
  const invoice = relevant.find((doc) => doc.documentType === 'physical_therapy_invoice');
  const estimate = relevant.find((doc) => doc.documentType === 'surgery_estimate');
  const mri = relevant.find((doc) => doc.documentType === 'mri_report');
  const source = patient === 'Priya' ? invoice : estimate;
  const amount = source?.fields.totalAmount ?? null;
  return {
    patient,
    type: patient === 'Priya' ? 'physical_therapy' : 'surgery',
    amount,
    treatment: invoice?.fields.proposedTreatment || estimate?.fields.proposedTreatment || null,
    sessions: invoice?.fields.sessions || null,
    claimStatus: invoice?.fields.status || null,
    diagnosis: mri?.fields.diagnosis || invoice?.fields.medicalCondition || null,
    procedures: estimate?.fields.procedureCodes || []
  };
}

function cobFactsFrom(docs, patient) {
  const relevant = docs.filter((doc) => doc.fields.patient === patient);
  const source = patient === 'Priya'
    ? relevant.find((doc) => doc.documentType === 'physical_therapy_invoice')
    : relevant.find((doc) => doc.documentType === 'surgery_estimate');
  return {
    mockCobOrder: source?.fields.mockCobOrder || null,
    coverageConfirmation: source?.fields.coverageConfirmation || null
  };
}

function safeAgentError(error) {
  const message = typeof error?.message === 'string' ? error.message : 'Local AI execution failed.';
  return message
    .replace(/https?:\/\/\S+/gi, '[local service]')
    .replace(/\b(api[_ -]?key|token|password)\s*[:=]\s*\S+/gi, '$1=[redacted]')
    .replace(/\bBearer\s+\S+/gi, 'Bearer [redacted]')
    .replace(/[\r\n\t]+/g, ' ')
    .slice(0, 240);
}

async function analyze(req, res, next) {
  const events = [];
  try {
    if (!req.files?.length) return res.status(400).json({ error: 'Upload at least one supported document.' });
    activity(events, 'Documents received');
    const documents = [];
    for (const file of req.files) {
      activity(events, `Extracting ${file.originalname}`, 'running');
      const doc = await extractDocument(file);
      documents.push(doc);
      activity(events, `Extracted ${file.originalname}`, doc.processingStatus === 'success' ? 'complete' : 'warning');
    }
    const queryDoc = documents.find((doc) => doc.documentType === 'user_request');
    const userQuery = queryDoc?.extractedText || req.body.userQuery || 'Analyze the uploaded documents.';
    const claims = ['Priya', 'Aarav'].map((patient) => {
      const claim = claimFrom(documents, patient);
      const cobFacts = cobFactsFrom(documents, patient);
      const cob = determineCOB(patient, cobFacts);
      const calculation = claim.amount === null ? null : calculateClaim({ billedAmount: claim.amount, cob });
      return { ...claim, cob, calculation };
    }).filter((claim) => claim.amount !== null || claim.diagnosis);
    activity(events, 'COB rules evaluated');

    let letter = null;
    const aarav = claims.find((claim) => claim.patient === 'Aarav');
    if (aarav?.amount && aarav.diagnosis) {
      letter = await generateDraft({
        patient: 'Aarav',
        diagnosis: aarav.diagnosis,
        procedures: aarav.procedures,
        amount: aarav.amount,
        cob: aarav.cob
      });
      activity(events, 'Preauthorization draft generated');
    }

    let agent = { summary: 'Local AI is unavailable; deterministic extraction and calculations completed.', toolActivity: [] };
    try {
      agent = await runAgent({ userQuery, documents, events });
      activity(events, 'Local AI analysis completed');
    } catch (error) {
      activity(events, 'Local AI analysis failed', 'warning', safeAgentError(error));
    }

    const result = {
      documents,
      claims,
      agent,
      letter,
      events,
      disclaimer: 'Prototype only. Mock policy data and illustrative rules are not insurer verification, medical advice, coverage approval, or payment confirmation.'
    };
    if (mongoose.connection.readyState === 1) {
      const saved = await Analysis.create({ results: result });
      result.analysisId = saved.id;
    }
    res.status(200).json(result);
  } catch (error) {
    next(error);
  } finally {
    await cleanup(req.files || []);
  }
}

async function getAnalysis(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) return res.status(503).json({ error: 'Persistent analysis storage is unavailable.' });
    const analysis = await Analysis.findById(req.params.id);
    if (!analysis) return res.status(404).json({ error: 'Analysis not found.' });
    res.json(analysis.results);
  } catch (error) {
    next(error);
  }
}

module.exports = { analyze, getAnalysis, claimFrom, cobFactsFrom };
