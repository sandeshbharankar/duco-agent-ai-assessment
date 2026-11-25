function notFound(req, res) { res.status(404).json({ error: 'Not found' }); }
function errorHandler(error, req, res, next) { // eslint-disable-line no-unused-vars
  console.error(error.message);
  res.status(error.status || 500).json({ error: error.expose ? error.message : 'Unable to process this request.' });
}
module.exports = { notFound, errorHandler };
