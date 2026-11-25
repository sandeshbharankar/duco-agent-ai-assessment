const mongoose = require('mongoose'); module.exports = mongoose.model('Policy', new mongoose.Schema({ policyId: String, policyholder: String, details: mongoose.Schema.Types.Mixed }));
