const Tesseract = require('tesseract.js');
async function extractImageText(filePath) {
  const result = await Tesseract.recognize(filePath, 'eng', { logger: () => undefined });
  return { text: result.data.text || '', confidence: result.data.confidence ?? null };
}
module.exports = { extractImageText };
