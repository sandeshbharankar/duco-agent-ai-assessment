const mongoose = require('mongoose');

let state = 'disconnected';
async function connectDatabase() {
  try { await mongoose.connect(process.env.MONGODB_URI); state = 'connected'; }
  catch (error) { state = 'unavailable'; console.warn(`MongoDB unavailable: ${error.message}. Analysis continues without persistence.`); }
}
function databaseStatus() { return state; }
module.exports = { connectDatabase, databaseStatus };
