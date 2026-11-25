const fs = require('fs/promises');
const path = require('path');
async function cleanup(files = []) { await Promise.all(files.map((file) => fs.unlink(file.path).catch(() => undefined))); }
function safeDownloadPath(id) { return path.join(__dirname, '..', 'generated', `${id}.pdf`); }
module.exports = { cleanup, safeDownloadPath };
