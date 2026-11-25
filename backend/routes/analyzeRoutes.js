const router = require('express').Router(); const { upload } = require('../middleware/uploadMiddleware'); const { analyze, getAnalysis } = require('../controllers/analyzeController'); const { policies } = require('../mock-apis/insuranceAPI');
router.post('/analyze', upload.array('documents', 6), analyze); router.get('/analyses/:id', getAnalysis); router.get('/policies', (req, res) => res.json({ mock: true, policies })); router.get('/claims', (req, res) => res.json({ message: 'Claims are created from the current analysis upload.' }));
module.exports = router;
