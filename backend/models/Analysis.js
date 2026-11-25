const mongoose = require('mongoose');
module.exports = mongoose.model('Analysis', new mongoose.Schema({ createdAt: { type: Date, default: Date.now }, results: mongoose.Schema.Types.Mixed }));
