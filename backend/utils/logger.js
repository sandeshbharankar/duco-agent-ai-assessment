function activity(events, label, status = 'complete', detail = '') { events.push({ label, status, detail, at: new Date().toISOString() }); }
module.exports = { activity };
