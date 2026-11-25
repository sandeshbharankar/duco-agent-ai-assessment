const mongoose = require('mongoose'); module.exports = mongoose.model('Patient', new mongoose.Schema({ name: String, relationships: mongoose.Schema.Types.Mixed }));
