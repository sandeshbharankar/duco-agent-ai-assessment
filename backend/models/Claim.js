const mongoose = require('mongoose'); module.exports = mongoose.model('Claim', new mongoose.Schema({ patient: String, type: String, amount: Number, details: mongoose.Schema.Types.Mixed }));
